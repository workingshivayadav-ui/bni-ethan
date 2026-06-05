FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy app files
COPY . .

# Build
RUN npm run build

# Expose port
EXPOSE 3000

# Start app
ENV NODE_ENV=production
CMD ["npm", "start"]
