# Stage 1 - Build React frontend
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# Stage 2 - Python backend (uv)
FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# ssh: scripts run on remote hosts over SSH
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssh-client \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    PATH="/app/.venv/bin:$PATH"

# Install dependencies first (cached unless pyproject/uv.lock change)
COPY backend/pyproject.toml backend/uv.lock backend/.python-version ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend/main.py ./

# Copy React build output into backend static folder
COPY --from=frontend /app/dist ./static

COPY start.sh ./
RUN chmod +x start.sh

ENV HARBORMASTER_CONFIG=/config/config.json
EXPOSE 8000
CMD ["./start.sh"]
