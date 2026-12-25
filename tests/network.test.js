// The hand-written network must give the same numbers as the model of the thesis. keras.json has its answers.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { instruments } from '../src/instruments.js';
import { melPower, mfcc, spectrogram } from '../src/recognizer/features.js';
import layout from '../src/recognizer/layout.json';
import { predict, unpack } from '../src/recognizer/network.js';
import keras from './keras.json';

const read = (path) => new Uint8Array(readFileSync(new URL(path, import.meta.url))).buffer;
const weights = unpack(read('../src/recognizer/weights.bin'), layout);
const HEADER = 44; // bytes before the samples of a .wav

test.each(Object.keys(keras))('%s: the same numbers as Keras', (name) => {
  const signal = Float32Array.from(new Int16Array(read(`./clips/${name}.wav`), HEADER), (sample) => sample / 32768);
  const mel = melPower(signal);
  const coefficients = mfcc(mel);
  const { probabilities, filters } = predict(weights, spectrogram(mel), coefficients);

  keras[name].mfcc.forEach((expected, i) => expect(coefficients[i]).toBeCloseTo(expected, 2));
  keras[name].probabilities.forEach((expected, i) => expect(probabilities[i]).toBeCloseTo(expected, 2));
  expect(instruments[probabilities.indexOf(Math.max(...probabilities))].id).toBe(name);
  expect(filters).toHaveLength(32 * 64 * 64);
});
