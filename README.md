[![Cover: a low-poly model of the project](docs/cover.jpg)](https://main.dvp96gnnlun1.amplifyapp.com/projects/andean-instruments.html)

# Andean Musical Instrument Recognition — Web App

[![build](https://github.com/FilosofoCaucano/music-machine-learning-frontend/actions/workflows/build.yml/badge.svg)](https://github.com/FilosofoCaucano/music-machine-learning-frontend/actions/workflows/build.yml)

React app that takes a `.wav` recording, identifies which of 12 instruments used in Andean music is playing, and shows the probabilities, spectrogram and waveform.

**[The story of this project, with pictures](https://main.dvp96gnnlun1.amplifyapp.com/projects/andean-instruments.html)**

It is part of my [undergraduate thesis](https://hdl.handle.net/10893/38602) (Universidad del Valle, Colombia, 2025). The models, results and API are in [music-machine-learning-backend](https://github.com/FilosofoCaucano/music-machine-learning-backend).

## Running it

Start the [API](https://github.com/FilosofoCaucano/music-machine-learning-backend#running-the-api) first. Then, with Node.js on Windows:

```powershell
cd "Trabajo de grado/Frontend"
npm install
npm start
```

The app opens at <http://localhost:3000>.

## Resumen en español

Aplicación web del trabajo de grado: permite subir un audio, elegir el modelo (CNN, SVM o ensamblado) y ver el instrumento identificado. Hay más detalles en el [README original](Trabajo%20de%20grado/README.md).
