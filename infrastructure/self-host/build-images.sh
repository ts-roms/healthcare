#!/bin/sh
# Builds the self-hosted images from this repository (run from anywhere; for the vendor, not the client):
#
#   infrastructure/self-host/build-images.sh 1.1.0            # build and tag <registry>/healthcare-<app>:1.1.0 and :latest
#   PUSH=true infrastructure/self-host/build-images.sh 1.1.0  # and push them (docker login <registry> first)
#
# REGISTRY defaults to ghcr.io/ts-roms. The images hold compiled output only (infrastructure/self-host/Dockerfile).
set -eu
VERSION=${1:?usage: build-images.sh <version>}
REGISTRY=${REGISTRY:-ghcr.io/ts-roms}
PUSH=${PUSH:-false}
cd "$(dirname "$0")/../.."

for app in api notification-worker integration-worker staff portal kiosk; do
  image="$REGISTRY/healthcare-$app"
  echo "== $image:$VERSION"
  docker build -f infrastructure/self-host/Dockerfile --target "$app" \
    --label "org.opencontainers.image.version=$VERSION" \
    --label "org.opencontainers.image.revision=$(git rev-parse --short HEAD 2> /dev/null || echo unknown)" \
    -t "$image:$VERSION" -t "$image:latest" .
  if [ "$PUSH" = "true" ]; then
    docker push "$image:$VERSION"
    docker push "$image:latest"
  fi
done
echo "Built $VERSION for: api notification-worker integration-worker staff portal kiosk"
