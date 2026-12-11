FROM node:22-slim

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Compile TypeScript
RUN npm run build

EXPOSE 3000

# Start the Express API
CMD ["npm", "run", "start"]
