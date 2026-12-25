[![The page after listening to a charango: twelve instruments stand on plinths in front of the mountains, and the plinth of the charango rises to 100](docs/page.jpg)](https://filosofocaucano.github.io/music-machine-learning-frontend/)

# Which instrument is playing?

[![pages](https://github.com/FilosofoCaucano/music-machine-learning-frontend/actions/workflows/pages.yml/badge.svg)](https://github.com/FilosofoCaucano/music-machine-learning-frontend/actions/workflows/pages.yml)

A neural network that recognises twelve instruments of Andean music by their sound, running entirely in the browser.

**[Try it here](https://filosofocaucano.github.io/music-machine-learning-frontend/)** · [The story of the project, with pictures](https://main.dvp96gnnlun1.amplifyapp.com/projects/andean-instruments.html)

Tap an instrument to hear an example, choose a recording, or record four seconds with your microphone. The page then names the instrument and shows what the network heard. The audio never leaves your device, and the page is in Spanish, English and Portuguese.

It is part of my [undergraduate thesis](https://hdl.handle.net/10893/38602) (Universidad del Valle, Colombia, 2025). The training notebooks, the other two models and the API are in [music-machine-learning-backend](https://github.com/FilosofoCaucano/music-machine-learning-backend).

## How it works

```mermaid
flowchart LR
    A["Recording"] -->|"mono, 16 kHz"| B["Mel spectrogram<br/>and 20 MFCCs"]
    B --> C["Convolutional network"]
    C --> D["One probability<br/>per instrument"]
```

The first version of this app sent the audio to a server that ran TensorFlow. The network has only 108,044 weights, so I wrote it out in plain JavaScript:

- [`features.js`](src/recognizer/features.js) computes the same mel spectrogram and MFCCs as librosa.
- [`network.js`](src/recognizer/network.js) runs the layers of the Keras model, with no machine-learning library.
- [`worker.js`](src/recognizer/worker.js) keeps both off the main thread. An answer takes about a third of a second.

The weights are stored in half precision, in a file of 216 KB. The tests compare every probability with the ones that Keras gives.

## How often it is right

| Test | Result |
|---|---|
| 1,380 clips of the thesis, set aside before training | 97% exact |
| 29 free recordings from outside that dataset | 12 exact, 11 more in the right family |

New recordings are harder because the dataset has few different recordings of each instrument. [The backend's README](https://github.com/FilosofoCaucano/music-machine-learning-backend#limitations) explains it in detail.

## Running it

With Node.js 22 or later:

```sh
npm install
npm run dev
```

`npm test` builds the page, checks the network against Keras, and opens the page in Chrome to try every example.

The other two models of the thesis are too big for a browser. To offer them too, start [the API](https://github.com/FilosofoCaucano/music-machine-learning-backend#running-the-api) and run the page with its address:

```sh
VITE_API_URL=http://127.0.0.1:8000 npm run dev
```

## Credits

The example recordings come from Freesound and Wikimedia Commons. [`CREDITS.md`](CREDITS.md) lists their authors and licences. The code is under the [MIT licence](LICENSE).

## En español

Esta página reconoce doce instrumentos andinos por su sonido, y todo pasa en tu navegador: el audio no se envía a ninguna parte. Es la aplicación de mi trabajo de grado en la Universidad del Valle. [Pruébala aquí](https://filosofocaucano.github.io/music-machine-learning-frontend/).

## Em português

Esta página reconhece doze instrumentos andinos pelo som, e tudo acontece no seu navegador: o áudio não é enviado a lugar nenhum. É o aplicativo do meu trabalho de conclusão de curso na Universidad del Valle. [Teste aqui](https://filosofocaucano.github.io/music-machine-learning-frontend/?lang=pt).
