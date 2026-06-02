#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMAGE_NAME="${1:-}"

if [[ -z "$IMAGE_NAME" ]]; then
  echo "Usage: ./scripts/push-docker-image.sh <dockerhub-username/inventory-backend:tag>"
  echo "Example: ./scripts/push-docker-image.sh johndoe/inventory-backend:latest"
  exit 1
fi

echo "Building backend image..."
docker build -t "$IMAGE_NAME" "$ROOT_DIR/backend"

echo "Pushing to Docker Hub..."
docker push "$IMAGE_NAME"

echo "Done. Docker Hub image: $IMAGE_NAME"
