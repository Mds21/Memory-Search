#!/usr/bin/env bash
# Runs once when the codespace is created (and again after a rebuild): tools, Python packages, settings.
set -euo pipefail
cd "$(dirname "$0")/../backend"

# The base image lists a Yarn package source whose signing key is missing, which fails the whole update. Not needed here.
sudo find /etc/apt/sources.list.d -name '*yarn*' -delete
sudo apt-get update
sudo apt-get install -y --no-install-recommends ffmpeg poppler-utils tesseract-ocr tesseract-ocr-eng tesseract-ocr-hin \
  tesseract-ocr-mar tesseract-ocr-tam tesseract-ocr-spa libgl1 libglib2.0-0

# torch and torchvision from the CPU index: the default ones bring gigabytes of GPU libraries
pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install --no-cache-dir -r requirements.txt open_clip_torch transformers faster-whisper

mkdir -p data
if [ ! -f .env ]; then
  umask 077
  cat > .env <<EOF
DATABASE_URL=sqlite:///./data/smriti.db
DATA_DIR=./data
JWT_SECRET=$(python -c 'import secrets; print(secrets.token_urlsafe(48))')
ALLOWED_ORIGINS=http://localhost:3000,https://memory-search-five.vercel.app
TEXT_EMBEDDER=hash
IMAGE_EMBEDDER=openclip
VLM=basic
LLM=auto
STT=faster_whisper:small
WORKER_CONCURRENCY=1
EOF
fi
echo "Setup finished."
