# Identificaci�n de Instrumentos Andinos

Este proyecto tiene como objetivo desarrollar un sistema de identificaci�n de instrumentos musicales en la regi�n andina utilizando t�cnicas de aprendizaje autom�tico.

# 🎵 Identificador de Instrumentos Andinos con IA

Este proyecto permite **subir un archivo `.wav`** desde el frontend, seleccionar un modelo de IA entrenado (SVM, CNN, Ensemble) y obtener la predicción del **instrumento andino** detectado, junto con gráficas y visualizaciones como el espectrograma y la forma de onda.

---

## 📁 Estructura

- **Backend (Django + DRF)**  
  Procesa el audio, clasifica el instrumento, genera gráficos y maneja la base de datos.

- **Frontend (React + Chart.js)**  
  Interfaz amigable para que el usuario suba el audio, vea las predicciones, gráficos y resultados.

---

## 🚀 Cómo iniciar el proyecto

### 1. Clonar el repositorio (si aplica)

```bash
git clone https://github.com/tuusuario/tu-repo.git
cd MusicMachineLearning-Backend/Backend


2. 🔧 Backend - Django
Requisitos:
Python 3.10+

Virtualenv

Iniciar entorno y dependencias

python -m venv venv
venv\Scripts\activate     # En Windows
# source venv/bin/activate  # En Linux/Mac

pip install -r requirements.txt


python manage.py makemigrations
python manage.py migrate

Cargar modelos entrenados
Asegúrate de tener en Backend/Api/ML/ los archivos:

svm_instrumentos.pkl

multiclass_model.h5 (CNN)

(opcional) ensemble_model.pkl

Levantar el servidor

python manage.py runserver

Tu backend estará corriendo en http://127.0.0.1:8000

3. 💻 Frontend - React

cd ../../MusicMachineLearning-Frontend/Trabajo de grado/Frontend

npm install         # Instala las dependencias
npm start           # Inicia el servidor local


Accede a http://localhost:3000 para usar la app.

📦 Funcionalidades
Subida de archivos .wav

Selección de modelo IA (SVM, CNN, Ensemble)

Predicción del instrumento

Visualización de probabilidades (gráfica de barras)

Espectrograma y forma de onda del audio

Backend documentado y conectado con base de datos

🛠 Recomendación
Usa archivos .wav de buena calidad y corta duración para mejores resultados.

🧠 Créditos
Proyecto de grado – Clasificación de instrumentos andinos usando Machine Learning e interfaces modernas con React y Django


```
