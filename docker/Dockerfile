# Usa una imagen base de Python
FROM python:3.9-slim

# Establece el directorio de trabajo dentro del contenedor
WORKDIR /app

# Copia el directorio de las funciones Lambda y los archivos de requerimientos
# Asumimos que el Dockerfile está en 'docker/' y las lambdas en 'lambda-functions/'
COPY ../lambda-functions/ /app

# Instala las dependencias de Python
# Usamos el requirements.txt que está dentro de la carpeta de las lambdas
RUN pip install --no-cache-dir -r requirements.txt

# Expone el puerto que usará la aplicación
# Este puerto debe coincidir con el que tu aplicación (si fuera un servidor web) escucharía
EXPOSE 8080

# Comando para ejecutar la aplicación
# NOTA: Como las funciones son Lambdas y no un servidor web,
# este comando es un placeholder. Para un desarrollo real,
# aquí iría el comando para iniciar tu servidor (ej: gunicorn, uvicorn, etc.)
CMD ["echo", "El contenedor web está corriendo. Las funciones Lambda están en /app. Se necesita un framework como Flask/FastAPI para exponerlas como API."]