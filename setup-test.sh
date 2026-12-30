#!/usr/bin/env bash
# Generate a ready-to-use local test environment:
#   - public/conf.json (fresh launch date 10 days from today at 15:00 local time)
#   - public/test-background.jpg (free stock image from Picsum Photos)
# Existing future configs are kept unless --force is passed.

set -euo pipefail

FORCE=0
for arg in "$@"; do
  case "$arg" in
    --force)
      FORCE=1
      ;;
    -h|--help)
      echo "Usage: ./setup-test.sh [--force]"
      echo "  --force  overwrite an existing public/conf.json even if its launch date is in the future"
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      echo "Usage: ./setup-test.sh [--force]" >&2
      exit 1
      ;;
  esac
done

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$REPO_ROOT"

CONF_PATH="public/conf.json"
IMAGE_PATH="public/test-background.jpg"
IMAGE_URL="/test-background.jpg"
IMAGE_SOURCE="https://picsum.photos/1920/1080"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js 26 LTS is required but 'node' was not found in PATH." >&2
  exit 1
fi

mkdir -p public

# Download the optional background image to a temporary file so a failed
# request never corrupts an existing local image or the generated config.
IMAGE_STATUS="not downloaded"
if command -v curl >/dev/null 2>&1; then
  TMP_IMAGE="${IMAGE_PATH}.tmp.$$"
  if curl -fsSL --connect-timeout 10 --max-time 30 "$IMAGE_SOURCE" -o "$TMP_IMAGE" && [ -s "$TMP_IMAGE" ]; then
    mv "$TMP_IMAGE" "$IMAGE_PATH"
    IMAGE_STATUS="downloaded to $IMAGE_PATH"
  else
    rm -f "$TMP_IMAGE"
    echo "Warning: could not download a background image from $IMAGE_SOURCE (offline or network error)." >&2
    if [ -f "$IMAGE_PATH" ]; then
      IMAGE_STATUS="download failed (kept existing $IMAGE_PATH)"
    else
      IMAGE_STATUS="download failed (solid dark background fallback will be used)"
    fi
  fi
else
  echo "Warning: curl not found; skipping background image download." >&2
  if [ -f "$IMAGE_PATH" ]; then
    IMAGE_STATUS="skipped, curl unavailable (kept existing $IMAGE_PATH)"
  else
    IMAGE_STATUS="skipped, curl unavailable (solid dark background fallback will be used)"
  fi
fi

node - "$CONF_PATH" "$FORCE" "$IMAGE_URL" "$IMAGE_STATUS" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');

const [confPath, forceArg, imageUrl, imageStatus] = process.argv.slice(2);
const force = forceArg === '1';

const pad = (value) => String(value).padStart(2, '0');
const formatLocalIso = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T` +
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

const now = new Date();
const launchDate = new Date(
  now.getFullYear(),
  now.getMonth(),
  now.getDate() + 10,
  15,
  0,
  0
);
const launchIso = formatLocalIso(launchDate);

let existing = null;
if (!force && fs.existsSync(confPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(confPath, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      existing = parsed;
    }
  } catch {
    existing = null;
  }
}

const existingLaunchDate =
  existing && typeof existing.lancamento === 'string'
    ? new Date(existing.lancamento)
    : null;
const keepExisting =
  !force &&
  existing !== null &&
  existingLaunchDate !== null &&
  !Number.isNaN(existingLaunchDate.getTime()) &&
  existingLaunchDate.getTime() > now.getTime();

const describeTransparency = (config) => {
  const transparencia = config && config.transparencia;
  if (!transparencia || typeof transparencia !== 'object' || Array.isArray(transparencia)) {
    const porcetagem = config && config.porcetagem !== undefined ? config.porcetagem : 0;
    return `default (legacy porcetagem=${porcetagem}% opacity)`;
  }
  if (transparencia.modo === 'fixed') {
    return `fixed (valor=${transparencia.valor}% transparency)`;
  }
  if (transparencia.modo === 'timed') {
    return (
      `timed (inicio=${transparencia.inicio}, ` +
      `porcentagemInicio=${transparencia.porcentagemInicio}% transparency, ` +
      `porcentagemFim=${transparencia.porcentagemFim}% transparency)`
    );
  }
  return `default (modo=${transparencia.modo || 'default'})`;
};

if (keepExisting) {
  console.log(`Kept existing ${confPath} (launch date is still in the future).`);
  console.log(`  lancamento: ${existing.lancamento}`);
  console.log(`  transparencia: ${describeTransparency(existing)}`);
  console.log(`  imagem: ${existing.imagem || 'none (solid dark background)'}`);
} else {
  const useTimed = Math.random() < 0.5;
  let transparencia;

  if (useTimed) {
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 1,
      15,
      0,
      0
    );
    const startIso = formatLocalIso(startDate);
    // Timed values are transparency percentages: 50% transparency at start
    // ramps down to 0% transparency (= 100% opacity) at launch.
    transparencia = {
      modo: 'timed',
      inicio: startIso,
      porcentagemInicio: 50,
      porcentagemFim: 0
    };
  } else {
    const options = [50, 75, 100];
    const valor = options[Math.floor(Math.random() * options.length)];
    transparencia = {
      modo: 'fixed',
      valor
    };
  }

  const config = {
    lancamento: launchIso,
    emBreve: false,
    imagem: imageUrl,
    transparencia
  };

  fs.mkdirSync(path.dirname(confPath), { recursive: true });
  fs.writeFileSync(confPath, `${JSON.stringify(config, null, 2)}\n`);

  console.log(`${force ? 'Generated (forced)' : 'Generated'} ${confPath}.`);
  console.log(`  lancamento: ${config.lancamento}`);
  console.log(`  transparencia: ${describeTransparency(config)}`);
  console.log(`  imagem: ${config.imagem}`);
}

console.log(`  image status: ${imageStatus}`);
NODE
