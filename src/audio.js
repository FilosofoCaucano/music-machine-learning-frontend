import { SAMPLE_RATE } from './recognizer/features.js';

const LONGEST = 30; // seconds of a recording that the network listens to
const BLOCK = 512;

/** Reads a file or an address: a mono signal at 16 kHz, without the silence at the start. Fails with 'file' or 'silence'. */
export async function decode(source) {
  const data = await (typeof source === 'string' ? (await fetch(source)).arrayBuffer() : source.arrayBuffer());
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE); // Decoding also converts to its sample rate.
  const sound = await context.decodeAudioData(data).catch(() => { throw new Error('file'); });
  const channels = Array.from({ length: sound.numberOfChannels }, (_, c) => sound.getChannelData(c));
  const mono = channels.length === 1 ? channels[0] : channels[0].map((_, i) => channels.reduce((sum, c) => sum + c[i], 0) / channels.length);
  const loudness = blocks(mono);
  const loudest = Math.max(...loudness);
  if (loudest < 0.002) throw new Error('silence');
  const first = loudness.findIndex((level) => level > loudest * 0.02);
  const start = first * BLOCK > SAMPLE_RATE / 4 ? (first - 1) * BLOCK : 0;
  return { signal: mono.slice(start, start + LONGEST * SAMPLE_RATE), start: start / SAMPLE_RATE };
}

/** How loud each 32 ms are. */
export function blocks(signal) {
  return Array.from({ length: Math.ceil(signal.length / BLOCK) }, (_, b) => {
    const part = signal.subarray(b * BLOCK, (b + 1) * BLOCK);
    return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length);
  });
}

export const BLOCKS_PER_SECOND = SAMPLE_RATE / BLOCK;

/** Records from the microphone. `onBands` gets twelve levels between 0 and 1, and the seconds left. */
export async function record(seconds, onBands) {
  // Calls want clean voices; the network wants the sound as it is.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const context = new AudioContext();
  const analyser = new AnalyserNode(context, { fftSize: 1024, smoothingTimeConstant: 0.6 });
  context.createMediaStreamSource(stream).connect(analyser);
  const spectrum = new Uint8Array(analyser.frequencyBinCount);
  const recorder = new MediaRecorder(stream);
  const parts = [];
  recorder.ondataavailable = ({ data }) => parts.push(data);
  const stopped = new Promise((resolve) => { recorder.onstop = resolve; });
  recorder.start();
  const end = performance.now() + seconds * 1000;
  await new Promise((resolve) => {
    const watch = setInterval(() => {
      const left = (end - performance.now()) / 1000;
      analyser.getByteFrequencyData(spectrum);
      onBands(Array.from({ length: 12 }, (_, band) => {
        const from = Math.floor(2 ** (1 + band * 0.6));
        const to = Math.floor(2 ** (1 + (band + 1) * 0.6)) + 1;
        return spectrum.subarray(from, to).reduce((sum, v) => sum + v, 0) / (to - from) / 255;
      }), Math.max(0, left));
      if (left <= 0) {
        clearInterval(watch);
        resolve();
      }
    }, 50);
  });
  recorder.stop();
  await stopped;
  stream.getTracks().forEach((track) => track.stop());
  context.close();
  return new Blob(parts, { type: recorder.mimeType });
}
