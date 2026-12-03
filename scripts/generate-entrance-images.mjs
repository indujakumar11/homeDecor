// ============================================================================
// ONE-TIME SCRIPT — home-page entrance intro image generation
// ============================================================================
// Generates the responsive WebP files used by EntranceIntro from the
// full-resolution PNG originals in assets-src/entrance (source-only and
// git-ignored: ~45 MB each, never part of the build). Outputs are written to
// public/assets/entrance as `<name>-<width>.webp`.
// Run manually with `node scripts/generate-entrance-images.mjs` whenever a
// source image changes — NOT part of the build, NOT imported by the app, and
// `sharp` is a devDependency used only by scripts.
//
// Originals are read-only here. The only operation is a proportional resize
// (aspect ratio preserved, no crop, no colour/tone adjustment) plus WebP
// encoding — the photographed interior is never altered.
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SRC_DIR = 'assets-src/entrance';
const OUT_DIR = 'public/assets/entrance';

// 1280 for phones, 1920 for typical laptops, 2560 for large/retina desktops.
// The intro scales images up to ~1.6x mid-transition, so 2560 keeps them
// sharp on a 1920px-wide screen at peak zoom.
// 3840 for portrait phones: a 16:9 photo covering a tall screen renders
// ~4x the screen's width, so on 3x displays smaller files look soft.
// The panorama renders wider still (and grows), so it also gets 5120.
const WIDTHS = [1280, 1920, 2560, 3840];
const PANORAMA_WIDTHS = [...WIDTHS, 5120];
const QUALITY = 84;

const FILES = ['entrance-01.png', 'entrance-02.png', 'entrance-03.png', 'entrance-06.png'];
const PANORAMA = 'entrance-06.png';

async function main() {
  const absSrc = path.join(ROOT, SRC_DIR);
  const absOut = path.join(ROOT, OUT_DIR);
  const existing = new Set(await readdir(absSrc));

  const only = process.argv[2]; // optional: regenerate a single source file
  for (const file of FILES.filter((f) => !only || f === only)) {
    if (!existing.has(file)) {
      console.warn(`[skip] ${SRC_DIR}/${file} not found`);
      continue;
    }

    const srcPath = path.join(absSrc, file);
    const base = file.slice(0, -path.extname(file).length);
    const srcMeta = await sharp(srcPath).metadata();

    for (const width of file === PANORAMA ? PANORAMA_WIDTHS : WIDTHS) {
      const outName = `${base}-${width}.webp`;
      const outPath = path.join(absOut, outName);

      await sharp(srcPath, { limitInputPixels: false })
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 6, smartSubsample: true })
        .toFile(outPath);

      const outMeta = await sharp(outPath).metadata();
      const outSize = (await stat(outPath)).size;
      console.log(
        `${OUT_DIR}/${outName}: ${srcMeta.width}x${srcMeta.height} ` +
        `-> ${outMeta.width}x${outMeta.height} (${(outSize / 1024).toFixed(0)} KB)`
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
