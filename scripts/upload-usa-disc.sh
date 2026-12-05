#!/usr/bin/env bash
set -euo pipefail

REPO="hummingbird-9/Ace-Combat-3"
TAG="usa-disc"
EXPECTED_SIZE="644977200"
EXPECTED_SHA256="32f6dda886f5d5f079ce3ade3c82fca270f39e45c85760bdbe6bfedd6b437550"
ARCHIVE="${1:-$HOME/Downloads/Ace Combat 3_ Electrosphere.zip}"

for tool in 7z gh sha256sum; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    printf 'Missing required tool: %s\n' "$tool" >&2
    printf 'On Arch Linux, install the tools with: sudo pacman -S 7zip github-cli\n' >&2
    exit 1
  fi
done

if [[ ! -f "$ARCHIVE" ]]; then
  printf 'Archive not found: %s\n' "$ARCHIVE" >&2
  printf 'Pass the archive path as the first argument.\n' >&2
  exit 1
fi

gh auth status --hostname github.com >/dev/null

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/extracted"
7z x -y -o"$TMP/extracted" "$ARCHIVE" >/dev/null

BIN="$(find "$TMP/extracted" -type f -iname '*.bin' -print -quit)"
if [[ -z "$BIN" ]]; then
  printf 'No .bin disc image was found in the archive.\n' >&2
  exit 1
fi

SIZE="$(stat -c '%s' "$BIN")"
HASH="$(sha256sum "$BIN" | awk '{print $1}')"
if [[ "$SIZE" != "$EXPECTED_SIZE" || "$HASH" != "$EXPECTED_SHA256" ]]; then
  printf 'The extracted disc does not match the inspected USA image.\n' >&2
  printf 'Size: %s (expected %s)\nSHA-256: %s\n' "$SIZE" "$EXPECTED_SIZE" "$HASH" >&2
  exit 1
fi

cp "$BIN" "$TMP/Ace-Combat-3-USA.bin"
cat > "$TMP/Ace-Combat-3-USA.cue" <<'CUE'
FILE "Ace-Combat-3-USA.bin" BINARY
  TRACK 01 MODE2/2352
    INDEX 01 00:00:00
CUE

printf 'Verified Ace Combat 3 USA disc (%s bytes).\n' "$SIZE"
printf 'Uploading the disc image and cue sheet to %s, release %s…\n' "$REPO" "$TAG"

if gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1; then
  gh release upload "$TAG" "$TMP/Ace-Combat-3-USA.bin" "$TMP/Ace-Combat-3-USA.cue" --clobber --repo "$REPO"
else
  gh release create "$TAG" \
    "$TMP/Ace-Combat-3-USA.bin" \
    "$TMP/Ace-Combat-3-USA.cue" \
    --repo "$REPO" \
    --title "Ace Combat 3 USA disc data" \
    --notes "USA release data for the browser player. Disc file was verified by SHA-256 before upload."
fi

printf '\nUpload complete. The browser player can now load the USA release in English.\n'
printf 'https://cdn.humming6ird-9.workers.dev/Ace-Combat-3-USA.cue\n'
