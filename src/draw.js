// From quiet to loud: night, sky, teal, gold and bone. Each step is lighter than the one before.
const STOPS = [[11, 29, 92], [23, 71, 214], [47, 163, 154], [226, 178, 60], [255, 252, 244]];

const ramp = Array.from({ length: 256 }, (_, i) => {
  const at = (i / 255) * (STOPS.length - 1);
  const step = Math.min(Math.floor(at), STOPS.length - 2);
  return STOPS[step].map((c, k) => c + (STOPS[step + 1][k] - c) * (at - step));
});

/** Paints a picture whose rows go from low pitch to high pitch. */
export function paint(canvas, values, size) {
  const context = canvas.getContext('2d');
  const image = context.createImageData(size, size);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const [r, g, b] = ramp[Math.round(values[row * size + column] * 255)];
      image.data.set([r, g, b, 255], ((size - 1 - row) * size + column) * 4);
    }
  }
  context.putImageData(image, 0, 0);
}
