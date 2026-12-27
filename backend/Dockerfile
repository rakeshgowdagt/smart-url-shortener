# Use lightweight Node.js Alpine image
FROM node:24-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install production dependencies (npm ci requires package-lock.json)
RUN npm ci --omit=dev

# Copy backend source code
COPY src/ ./src/

# Expose the application port
EXPOSE 5000

# Start the application using the actual entry point
CMD ["node", "src/server.js"]
