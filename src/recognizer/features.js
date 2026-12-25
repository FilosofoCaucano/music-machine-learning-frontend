// What the network listens to: a mel spectrogram and twenty MFCCs.
// The numbers must match the ones it was trained with, which came from librosa:
//   melspectrogram(y, sr=16000, n_fft=2048, hop_length=512, n_mels=128) and mfcc(y, sr=16000, n_mfcc=20)

export const SAMPLE_RATE = 16000;
export const MELS = 128;
export const FRAMES = 128;
const FFT = 2048;
const HOP = 512;
const BINS = FFT / 2 + 1;
const COEFFICIENTS = 20;

const hann = Float64Array.from({ length: FFT }, (_, n) => 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / FFT));

// Slaney's mel scale: linear up to 1 kHz, logarithmic from there.
const STEP = 200 / 3;
const LOG_STEP = Math.log(6.4) / 27;
const toMel = (hz) => (hz < 1000 ? hz / STEP : 15 + Math.log(hz / 1000) / LOG_STEP);
const toHz = (mel) => (mel < 15 ? mel * STEP : 1000 * Math.exp(LOG_STEP * (mel - 15)));

// Each filter is a triangle over a few FFT bins: { first bin, weights }.
const filters = (() => {
  const top = toMel(SAMPLE_RATE / 2);
  const edges = Array.from({ length: MELS + 2 }, (_, i) => toHz((top * i) / (MELS + 1)));
  return Array.from({ length: MELS }, (_, m) => {
    const [low, centre, high] = edges.slice(m, m + 3);
    const weights = [];
    let first = -1;
    for (let bin = 0; bin < BINS; bin++) {
      const hz = (bin * SAMPLE_RATE) / FFT;
      const weight = Math.min((hz - low) / (centre - low), (high - hz) / (high - centre));
      if (weight > 0) {
        if (first < 0) first = bin;
        weights.push((weight * 2) / (high - low));
      }
    }
    return { first: Math.max(first, 0), weights: Float64Array.from(weights) };
  });
})();

// In-place FFT, radix 2.
const cosines = Float64Array.from({ length: FFT / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / FFT));
const sines = Float64Array.from({ length: FFT / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / FFT));
const reversed = Uint16Array.from({ length: FFT }, (_, i) => {
  let r = 0;
  for (let bit = 1; bit < FFT; bit <<= 1) r = (r << 1) | (i & bit ? 1 : 0);
  return r;
});
function fft(re, im) {
  for (let i = 0; i < FFT; i++) {
    const j = reversed[i];
    if (j > i) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let size = 2; size <= FFT; size <<= 1) {
    const half = size >> 1;
    const stride = FFT / size;
    for (let start = 0; start < FFT; start += size) {
      for (let k = 0; k < half; k++) {
        const c = cosines[k * stride];
        const s = sines[k * stride];
        const a = start + k;
        const b = a + half;
        const x = re[b] * c + im[b] * s;
        const y = im[b] * c - re[b] * s;
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
    }
  }
}

/** Mel power of every frame, one row of 128 bands after another. */
export function melPower(signal) {
  const frames = 1 + Math.floor(signal.length / HOP);
  const mel = new Float64Array(frames * MELS);
  const re = new Float64Array(FFT);
  const im = new Float64Array(FFT);
  const power = new Float64Array(BINS);
  for (let f = 0; f < frames; f++) {
    const start = f * HOP - FFT / 2; // Frames are centred: the first one starts before the sound.
    for (let n = 0; n < FFT; n++) re[n] = (signal[start + n] || 0) * hann[n];
    im.fill(0);
    fft(re, im);
    for (let b = 0; b < BINS; b++) power[b] = re[b] * re[b] + im[b] * im[b];
    for (let m = 0; m < MELS; m++) {
      const { first, weights } = filters[m];
      let sum = 0;
      for (let w = 0; w < weights.length; w++) sum += weights[w] * power[first + w];
      mel[f * MELS + m] = sum;
    }
  }
  return mel;
}

// Decibels with a floor 80 dB below the loudest point.
function toDecibels(power, reference) {
  const db = Float64Array.from(power, (p) => 10 * Math.log10(Math.max(1e-10, p) / reference));
  let top = -Infinity;
  for (const v of db) if (v > top) top = v;
  for (let i = 0; i < db.length; i++) if (db[i] < top - 80) db[i] = top - 80;
  return db;
}

/** 128 bands x 128 frames between 0 and 1. A clip shorter than four seconds is padded, a longer one is cut. */
export function spectrogram(mel) {
  let loudest = 1e-10;
  for (const p of mel) if (p > loudest) loudest = p;
  const db = toDecibels(mel, loudest);
  const frames = mel.length / MELS;
  const image = new Float32Array(MELS * FRAMES);
  let min = frames < FRAMES ? 0 : Infinity;
  let max = frames < FRAMES ? 0 : -Infinity;
  for (let f = 0; f < Math.min(frames, FRAMES); f++) {
    for (let m = 0; m < MELS; m++) {
      const v = db[f * MELS + m];
      if (v < min) min = v;
      if (v > max) max = v;
      image[m * FRAMES + f] = v;
    }
  }
  const range = max - min + 1e-6;
  for (let i = 0; i < image.length; i++) image[i] = (image[i] - min) / range;
  return image;
}

const dct = Array.from({ length: COEFFICIENTS }, (_, k) =>
  Float64Array.from({ length: MELS }, (_, m) => Math.sqrt((k ? 2 : 1) / MELS) * Math.cos((Math.PI * k * (2 * m + 1)) / (2 * MELS))),
);

/** Average of each of the first twenty MFCCs along the clip. */
export function mfcc(mel) {
  const db = toDecibels(mel, 1);
  const frames = mel.length / MELS;
  const mean = new Float64Array(MELS);
  for (let i = 0; i < db.length; i++) mean[i % MELS] += db[i] / frames;
  return Float32Array.from(dct, (row) => row.reduce((sum, c, m) => sum + c * mean[m], 0));
}
