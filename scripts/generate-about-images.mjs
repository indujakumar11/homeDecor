// ============================================================================
// ONE-TIME SCRIPT — About page image generation
// ============================================================================
// Generates the About hero's responsive WebP files from the full-resolution
// workshop photo in assets-src/about (source-only, git-ignored), plus the
// lotus-relief crop used on the "Custom Mural or Sculpture" process card.
// Outputs go to public/assets/about. Run manually with
// `node scripts/generate-about-images.mjs` whenever the source changes —
// NOT part of the build; `sharp` is a devDependency used only by scripts.
//
// Only proportional resizing, one crop and WebP encoding — the photo's
// content and colours are not altered.
import sharp from 'sharp';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'assets-src/about/workshop.png');
const OUT_DIR = path.join(ROOT, 'public/assets/about');

const HERO_WIDTHS = [1280, 1920, 2560];
const QUALITY = 84;

// The lotus relief on the wall, left of the sculpted face, as fractions of
// the photo (so it survives a re-export at a different resolution).
const LOTUS = { left: 0.456, top: 0.268, width: 0.136, height: 0.148 };
const LOTUS_WIDTH = 720;

async function report(file) {
  const meta = await sharp(file).metadata();
  const size = (await stat(file)).size;
  console.log(`${path.relative(ROOT, file)}: ${meta.width}x${meta.height} (${(size / 1024).toFixed(0)} KB)`);
}

async function main() {
  const src = sharp(SRC, { limitInputPixels: false });
  const { width, height } = await src.metadata();

  for (const w of HERO_WIDTHS) {
    const out = path.join(OUT_DIR, `workshop-${w}.webp`);
    await sharp(SRC, { limitInputPixels: false })
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 6, smartSubsample: true })
      .toFile(out);
    await report(out);
  }

  const out = path.join(OUT_DIR, 'lotus-relief.webp');
  await sharp(SRC, { limitInputPixels: false })
    .extract({
      left: Math.round(LOTUS.left * width),
      top: Math.round(LOTUS.top * height),
      width: Math.round(LOTUS.width * width),
      height: Math.round(LOTUS.height * height),
    })
    .resize({ width: LOTUS_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(out);
  await report(out);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
