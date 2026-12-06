#!/usr/bin/env bash
set -euo pipefail

# Build a self-contained Ace Combat 3 player deployment for Cloudflare Pages.
# The emulator source is MIT-licensed and is built from its upstream repository.
# The 645 MB disc image is split into 20 MiB static files because Pages has a
# 25 MiB per-file asset limit. The CDN Worker reassembles ranges transparently.

ROOT_DIR="$PWD"
WORK_DIR="$(mktemp -d)"
OUT_DIR="$ROOT_DIR/dist"
DISK_FILE="$WORK_DIR/Ace-Combat-3-USA.bin"

cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

UPSTREAM_REPO="https://github.com/mohrt/playstation.git"
DISK_URL="https://github.com/hummingbird-9/Ace-Combat-3/releases/download/usa-disc/Ace-Combat-3-USA.bin"
CUE_URL="https://github.com/hummingbird-9/Ace-Combat-3/releases/download/usa-disc/Ace-Combat-3-USA.cue"
EXPECTED_SIZE="644977200"
EXPECTED_SHA256="32f6dda886f5d5f079ce3ade3c82fca270f39e45c85760bdbe6bfedd6b437550"

echo "Cloning the PlayStation emulator source..."
git clone --depth 1 "$UPSTREAM_REPO" "$WORK_DIR/playstation"
cd "$WORK_DIR/playstation"

echo "Installing emulator build dependencies..."
npm ci --no-audit --no-fund

echo "Fetching the bundled OpenBIOS..."
npm run fetch:bios

# Ace Combat is inserted directly by the CDN Worker, so the optional homebrew
# catalogue can stay empty instead of downloading unrelated game images.
mkdir -p public/games
printf '{"games":[]}\n' > public/games/index.json

echo "Building the player..."
npm run build

mkdir -p "$OUT_DIR"
cp -a dist/. "$OUT_DIR/"
cp LICENSE "$OUT_DIR/PLAYSTATION-LICENSE.txt"

echo "Downloading the USA disc image..."
curl --fail --location --retry 5 --retry-all-errors --silent --show-error "$DISK_URL" -o "$DISK_FILE"

actual_size="$(wc -c < "$DISK_FILE" | tr -d ' ')"
if [[ "$actual_size" != "$EXPECTED_SIZE" ]]; then
  echo "Disc image size mismatch: expected $EXPECTED_SIZE, got $actual_size" >&2
  exit 1
fi

actual_sha="$(sha256sum "$DISK_FILE" | cut -d ' ' -f 1)"
if [[ "$actual_sha" != "$EXPECTED_SHA256" ]]; then
  echo "Disc image SHA-256 mismatch: $actual_sha" >&2
  exit 1
fi

echo "Downloading the CUE sheet..."
curl --fail --location --retry 5 --retry-all-errors --silent --show-error "$CUE_URL" -o "$OUT_DIR/Ace-Combat-3-USA.cue"

echo "Splitting the disc into Pages-compatible 20 MiB fragments..."
split --bytes=20M --numeric-suffixes=0 --suffix-length=4 "$DISK_FILE" "$OUT_DIR/Ace-Combat-3-USA.bin.cfpages-part-"

printf '{"size":%s,"parts":[' "$EXPECTED_SIZE" > "$OUT_DIR/Ace-Combat-3-USA.bin.manifest.json"
first=1
for part in "$OUT_DIR"/Ace-Combat-3-USA.bin.cfpages-part-*; do
  [[ -f "$part" ]] || continue
  name="$(basename "$part")"
  part_size="$(wc -c < "$part" | tr -d ' ')"
  if [[ "$first" -eq 0 ]]; then printf ',' >> "$OUT_DIR/Ace-Combat-3-USA.bin.manifest.json"; fi
  printf '{"path":"%s","size":%s}' "$name" "$part_size" >> "$OUT_DIR/Ace-Combat-3-USA.bin.manifest.json"
  first=0
done
printf ']}\n' >> "$OUT_DIR/Ace-Combat-3-USA.bin.manifest.json"

echo "Ace Combat 3 local asset build complete."
