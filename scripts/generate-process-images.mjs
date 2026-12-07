// ============================================================================
// ONE-TIME SCRIPT — Process page image generation
// ============================================================================
// Crops the photographic parts of the client's Process page design mockups
// (assets-src/process, git-ignored) into WebP files in public/assets/process:
// each process's hero photo, the eight mural/sculpture step photos and the
// three interior feature-panel images. Crops avoid the mockups' baked-in
// header, text and card borders. Run manually with
// `node scripts/generate-process-images.mjs` — NOT part of the build;
// `sharp` is a devDependency used only by scripts.
//
// Crop boxes are fractions of the source image, so they survive a re-export
// of the mockup at a different resolution.
import sharp from 'sharp';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'assets-src/process');
const OUT_DIR = path.join(ROOT, 'public/assets/process');
const QUALITY = 84;

// [left, top, right, bottom] as fractions; width = output width in px.
const MURAL_STEP_X = [
  [92, 383], [417, 709], [742, 1017], [1049, 1311],
  [1343, 1610], [1641, 1885], [1917, 2182], [2213, 2487],
]; // in the mockup's 2576px-wide reference frame
const CROPS = [
  { src: 'mural-mockup.png', out: 'mural-hero', box: [880 / 2576, 112 / 1450, 1, 722 / 1450], widths: [1280, 1920, 2560] },
  ...MURAL_STEP_X.map(([l, r], i) => ({
    src: 'mural-mockup.png',
    out: `mural-step-0${i + 1}`,
    box: [l / 2576, 975 / 1450, r / 2576, 1178 / 1450],
    widths: [560],
  })),
  // The client's lobby photo; only its top part is the photo (the rest is a
  // black band), so the crop stops just above that band's lit edge. The top
  // is trimmed too, below a smeared patch of ceiling above the relief face.
  { src: 'interior-hero-bg.png', out: 'interior-hero', box: [0, 436 / 4705, 1, 1935 / 4705], widths: [1280, 1920, 2560, 3840] },
  { src: 'interior-mockup.png', out: 'interior-materials', box: [0, 718 / 941, 250 / 1672, 1], widths: [250] },
  { src: 'interior-mockup.png', out: 'interior-team', box: [575 / 1672, 718 / 941, 770 / 1672, 1], widths: [195] },
  { src: 'interior-mockup.png', out: 'interior-quality', box: [1110 / 1672, 718 / 941, 1290 / 1672, 1], widths: [180] },
];

async function main() {
  for (const { src, out, box, widths } of CROPS) {
    const file = path.join(SRC_DIR, src);
    const { width, height } = await sharp(file, { limitInputPixels: false }).metadata();
    const [l, t, r, b] = box;
    const region = {
      left: Math.round(l * width),
      top: Math.round(t * height),
      width: Math.round((r - l) * width),
      height: Math.round((b - t) * height),
    };
    for (const w of widths) {
      const name = widths.length > 1 ? `${out}-${w}.webp` : `${out}.webp`;
      const outPath = path.join(OUT_DIR, name);
      await sharp(file, { limitInputPixels: false })
        .extract(region)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 6 })
        .toFile(outPath);
      const meta = await sharp(outPath).metadata();
      const size = (await stat(outPath)).size;
      console.log(`${name}: ${meta.width}x${meta.height} (${(size / 1024).toFixed(0)} KB)`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
