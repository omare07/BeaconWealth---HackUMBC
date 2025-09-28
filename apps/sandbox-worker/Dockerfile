# Multi-stage build for security and efficiency
FROM node:18-alpine AS builder

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

# Build the application
RUN npm run build

# Production stage
FROM node:18-alpine AS production

# Install Python for Python code execution
RUN apk add --no-cache \
    python3 \
    py3-pip \
    dumb-init \
    su-exec \
    && python3 -m pip install --no-cache-dir \
    numpy \
    pandas \
    scipy \
    && rm -rf /var/cache/apk/*

# Remove unnecessary packages for security
RUN apk del --purge \
    wget \
    curl \
    git \
    openssh \
    && rm -rf /tmp/* /var/tmp/*

# Create non-root user for security
RUN addgroup -g 1001 -S sandbox && \
    adduser -S sandbox -u 1001 -G sandbox

# Create necessary directories
RUN mkdir -p /app /sandbox /tmp/sandbox /app/logs && \
    chown -R sandbox:sandbox /app /sandbox /tmp/sandbox

# Set working directory
WORKDIR /app

# Copy built application from builder stage
COPY --from=builder --chown=sandbox:sandbox /app/dist ./dist
COPY --from=builder --chown=sandbox:sandbox /app/node_modules ./node_modules
COPY --from=builder --chown=sandbox:sandbox /app/package.json ./

# Security configurations
RUN echo 'sandbox:!:18000:0:99999:7:::' >> /etc/shadow && \
    chmod 000 /etc/shadow

# Set resource limits via labels
LABEL sandbox.cpu.limit="0.5"
LABEL sandbox.memory.limit="256m"
LABEL sandbox.disk.limit="100m"
LABEL sandbox.time.limit="30s"

# Environment variables
ENV NODE_ENV=production
ENV PORT=3001
ENV HOST=0.0.0.0

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3001/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

# Switch to non-root user
USER sandbox

# Use dumb-init to handle signals properly
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# Start the application
CMD ["node", "dist/server.js"]