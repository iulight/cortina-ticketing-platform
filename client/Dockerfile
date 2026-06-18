# Stage 1: Build
FROM node:22-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build argument for API URL
ARG VITE_API_URL=https://tickets-api.build-time.net
ENV VITE_API_URL=${VITE_API_URL}

# Build the application
RUN npm run build

# Stage 2: Production
FROM node:22-alpine AS production

WORKDIR /app

# Copy package files and install dependencies needed by vite preview
COPY package*.json ./
RUN npm ci

# Copy built application and config from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/vite.config.js ./

# Expose port 5173
EXPOSE 5173

# Start vite preview server
CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "5173"]
