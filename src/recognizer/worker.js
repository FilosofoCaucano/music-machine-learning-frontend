// Runs the network away from the page, so the page never freezes.
import { melPower, mfcc, spectrogram } from './features.js';
import { predict, unpack } from './network.js';
import layout from './layout.json';
import weightsUrl from './weights.bin?url';

const weights = fetch(weightsUrl)
  .then((response) => response.arrayBuffer())
  .then((buffer) => unpack(buffer, layout));

self.onmessage = async ({ data: { id, signal } }) => {
  try {
    const mel = melPower(signal);
    const picture = spectrogram(mel);
    const answer = predict(await weights, picture, mfcc(mel));
    self.postMessage({ id, picture, ...answer }, [picture.buffer, answer.filters.buffer]);
  } catch (error) {
    self.postMessage({ id, error: String(error) });
  }
};
