// The convolutional network of the thesis, written out by hand. It has 108,044 weights and needs no library.
//
//   spectrogram 128x128 -> [convolution 3x3, normalisation, halve] x2 -> convolution, normalisation, average -> 128 numbers
//   MFCC 20             -> dense                                                                              ->  64 numbers
//   both together       -> dense 64 -> dense 12 -> one probability per instrument

/** Turns the packed half-precision weights into named arrays. */
export function unpack(buffer, layout) {
  const half = new Uint16Array(buffer);
  const weights = {};
  let at = 0;
  for (const [name, length] of layout) {
    weights[name] = Float32Array.from(half.subarray(at, at + length), fromHalf);
    at += length;
  }
  return weights;
}

function fromHalf(h) {
  const exponent = (h >> 10) & 31;
  const fraction = h & 1023;
  const value = exponent ? 2 ** (exponent - 15) * (1 + fraction / 1024) : 2 ** -14 * (fraction / 1024);
  return h >> 15 ? -value : value;
}

// 3x3 convolution that keeps the size, then ReLU. Pixels are stored as rows of [channels].
function convolve(input, size, channels, kernel, bias) {
  const filters = bias.length;
  const output = new Float32Array(size * size * filters);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const out = (y * size + x) * filters;
      for (let f = 0; f < filters; f++) output[out + f] = bias[f];
      for (let ky = Math.max(0, 1 - y); ky < Math.min(3, size + 1 - y); ky++) {
        for (let kx = Math.max(0, 1 - x); kx < Math.min(3, size + 1 - x); kx++) {
          const from = ((y + ky - 1) * size + x + kx - 1) * channels;
          for (let c = 0; c < channels; c++) {
            const value = input[from + c];
            const k = ((ky * 3 + kx) * channels + c) * filters;
            for (let f = 0; f < filters; f++) output[out + f] += value * kernel[k + f];
          }
        }
      }
      for (let f = 0; f < filters; f++) if (output[out + f] < 0) output[out + f] = 0;
    }
  }
  return output;
}

function normalise(values, { gamma, beta, mean, variance }) {
  const channels = gamma.length;
  const scale = gamma.map((g, c) => g / Math.sqrt(variance[c] + 1e-3));
  const shift = beta.map((b, c) => b - mean[c] * scale[c]);
  for (let i = 0; i < values.length; i++) values[i] = values[i] * scale[i % channels] + shift[i % channels];
  return values;
}

function halve(input, size, channels) {
  const half = size / 2;
  const output = new Float32Array(half * half * channels);
  for (let y = 0; y < half; y++) {
    for (let x = 0; x < half; x++) {
      const a = (y * 2 * size + x * 2) * channels;
      const below = a + size * channels;
      for (let c = 0; c < channels; c++) {
        output[(y * half + x) * channels + c] = Math.max(input[a + c], input[a + channels + c], input[below + c], input[below + channels + c]);
      }
    }
  }
  return output;
}

function average(input, channels) {
  const output = new Float64Array(channels);
  for (let i = 0; i < input.length; i++) output[i % channels] += input[i];
  return Float32Array.from(output, (sum) => (sum * channels) / input.length);
}

function dense(input, kernel, bias) {
  return Float32Array.from(bias, (b, o) => input.reduce((sum, v, i) => sum + v * kernel[i * bias.length + o], b));
}

const relu = (values) => values.map((v) => Math.max(0, v));

/** The probability of each instrument, and what the 32 filters of the first layer saw (64x64 each, between 0 and 1). */
export function predict(w, image, coefficients) {
  const norm = (n) => ({ gamma: w[`gamma${n}`], beta: w[`beta${n}`], mean: w[`mean${n}`], variance: w[`variance${n}`] });
  const first = halve(normalise(convolve(image, 128, 1, w.kernel1, w.bias1), norm(1)), 128, 32);
  let x = normalise(convolve(first, 64, 32, w.kernel2, w.bias2), norm(2));
  x = normalise(convolve(halve(x, 64, 64), 32, 64, w.kernel3, w.bias3), norm(3));
  const both = Float32Array.from([...average(x, 128), ...relu(dense(coefficients, w.kernelM, w.biasM))]);
  const scores = dense(relu(dense(both, w.kernelA, w.biasA)), w.kernelB, w.biasB);
  const top = Math.max(...scores);
  const odds = scores.map((s) => Math.exp(s - top));
  const total = odds.reduce((a, b) => a + b);
  return { probabilities: odds.map((o) => o / total), filters: pictures(first, 64 * 64, 32) };
}

// One picture after another, each one stretched to go from 0 to 1.
function pictures(values, pixels, channels) {
  const output = new Float32Array(values.length);
  for (let c = 0; c < channels; c++) {
    const one = output.subarray(c * pixels, (c + 1) * pixels);
    for (let i = 0; i < pixels; i++) one[i] = values[i * channels + c];
    const min = one.reduce((a, b) => Math.min(a, b));
    const range = one.reduce((a, b) => Math.max(a, b)) - min || 1;
    for (let i = 0; i < pixels; i++) one[i] = (one[i] - min) / range;
  }
  return output;
}
