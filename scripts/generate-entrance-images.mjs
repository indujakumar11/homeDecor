// ============================================================================
// ONE-TIME SCRIPT — home-page entrance intro image generation
// ============================================================================
// Generates the responsive WebP files used by EntranceIntro from the
// full-resolution PNG originals in assets-src/entrance (source-only and
// git-ignored: ~45 MB each, never part of the build) — copies of the
// client-supplied photos (garden path, Buddha, relief-wall panorama). Outputs
// are written to public/assets/entrance as `<name>-<width>.webp`.
// Run manually with `node scripts/generate-entrance-images.mjs` whenever a
// source image changes — NOT part of the build, NOT imported by the app, and
// `sharp` is a devDependency used only by scripts.
//
// Originals are read-only here. The only operations are an optional crop, a
// proportional resize, and WebP encoding: no colour/tone adjustment, nothing
// added or removed — the photographed interior is never altered.
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SRC_DIR = 'assets-src/entrance';
const OUT_DIR = 'public/assets/entrance';

// 1280 for phones, 1920 for typical laptops, 2560 for large/retina desktops.
// 3840 for portrait phones (a 16:9 photo covering a tall screen renders ~4x
// the screen's width, so on 3x displays smaller files look soft) and for the
// deep zoom through the front door.
const WIDTHS = [1280, 1920, 2560, 3840];
const QUALITY = 84;

// `crop`: the region to keep, as fractions of the original (x0, x1, y0, y1).
const OUTPUTS = [
  { src: 'entrance-01.png', name: 'entrance-01' },
  { src: 'entrance-03.png', name: 'entrance-03' },
  // The lobby panorama with the woman relief. It renders wider still (and
  // grows), so it also gets 5120.
  { src: 'entrance-06.png', name: 'entrance-06', widths: [...WIDTHS, 5120] },
];

async function main() {
  const absSrc = path.join(ROOT, SRC_DIR);
  const absOut = path.join(ROOT, OUT_DIR);
  const existing = new Set(await readdir(absSrc));

  const only = process.argv[2]; // optional: regenerate a single output name
  for (const { src, name, crop, widths = WIDTHS } of OUTPUTS.filter((o) => !only || o.name === only)) {
    if (!existing.has(src)) {
      console.warn(`[skip] ${SRC_DIR}/${src} not found`);
      continue;
    }

    const srcPath = path.join(absSrc, src);
    const srcMeta = await sharp(srcPath, { limitInputPixels: false }).metadata();
    const edge = (f, size) => Math.min(size, Math.round(f * size));
    const region = crop && {
      left: edge(crop[0], srcMeta.width),
      top: edge(crop[2], srcMeta.height),
      width: edge(crop[1], srcMeta.width) - edge(crop[0], srcMeta.width),
      height: edge(crop[3], srcMeta.height) - edge(crop[2], srcMeta.height),
    };

    for (const width of widths) {
      const outName = `${name}-${width}.webp`;
      const outPath = path.join(absOut, outName);

      let pipeline = sharp(srcPath, { limitInputPixels: false });
      if (region) pipeline = pipeline.extract(region);
      await pipeline
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 6, smartSubsample: true })
        .toFile(outPath);

      const outMeta = await sharp(outPath).metadata();
      const outSize = (await stat(outPath)).size;
      console.log(
        `${OUT_DIR}/${outName}: ${srcMeta.width}x${srcMeta.height}` +
        `${region ? ` (crop ${region.width}x${region.height})` : ''} ` +
        `-> ${outMeta.width}x${outMeta.height} (${(outSize / 1024).toFixed(0)} KB)`
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
