# Imagen base de Node
FROM node:20-alpine

# Directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del codigo
COPY . .

# Compilar TypeScript a JavaScript
RUN npm run build

# Exponer el puerto del backend
EXPOSE 3001

# Comando para arrancar en produccion
CMD ["npm", "run", "start:prod"]