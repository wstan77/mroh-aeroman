# Stage 1: Builder
FROM node:22.20.0-slim AS builder

# Install C/C++ build tools and dependencies for Node.js compilation
RUN apt-get update && apt-get install -y \
    build-essential \
    python3-dev \
    git \
    && rm -rf /var/lib/apt/lists/*

# Declare build arguments
ARG MSAL_CLIENT_ID
ARG MSAL_AUTHORITY_TENANT_ID
ARG MSAL_AUTHORITY_POLICY
ARG PUBLIC_URL
ARG API_PROXY_PASS
ARG SESSION_TIMEOUT
ARG REGISTER_DOWNLOAD_TIMEOUT
ARG APPLICATION_INSIGHTS_CONNECTION_STRING
ARG RUNNING_ON_NODE

# Install pnpm globally (version from package.json engines)
RUN corepack enable && corepack prepare pnpm@9.11.0 --activate

# Set working directory
WORKDIR /app

# Copy only package files for better caching
COPY package.json pnpm-lock.yaml ./
COPY scripts/ ./scripts
# Install dependencies with frozen lockfile
RUN pnpm install --frozen-lockfile --prod=false

# Copy configuration files needed for build
COPY tsconfig.json tsconfig.sonar.json ./
COPY vite.config.ts vitest.config.ts ./
COPY postcss.config.js tailwind.config.ts ./
COPY eslint.config.js ./
COPY . .
# Build the application
RUN pnpm build

# Stage 2: Production
FROM nginx:1.27-alpine3.20 AS production

# Install git for version generation (if needed)
RUN apk add --no-cache git

# Copy built assets from builder stage
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

# Copy and set permissions for setup script
COPY --chown=nginx:nginx nginx-reverse-proxy-setup.sh /nginx-reverse-proxy-setup.sh
RUN chmod +x /nginx-reverse-proxy-setup.sh

# Set proper permissions for nginx user
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

# Switch to nginx user
USER nginx

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

# Use entrypoint for setup
ENTRYPOINT ["/nginx-reverse-proxy-setup.sh"]

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
