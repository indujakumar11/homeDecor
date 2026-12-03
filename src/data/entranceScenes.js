// Home-page entrance intro: the client-supplied walk-through photographs, in
// walking order (garden path -> threshold -> Buddha wall -> turn right to the
// relief wall). WebP files are generated from the untouched originals by
// scripts/generate-entrance-images.mjs.
//
// `handoff` describes where the NEXT shot's full frame sits inside this one,
// measured from matching landmarks in both photos (door frame and steps for
// 01->02, the Buddha statue for 02->03): its centre (cx, cy) and its width
// (w), all as fractions of this image. EntranceIntro zooms this image toward
// that region and fades the next shot in at the exact scale/offset where the
// two overlap, so each change of photo reads as one continuous forward camera
// move rather than a cut. `fade` is the part of the zoom (0-1) over which the
// next shot fades in.

const WIDTHS = [1280, 1920, 2560, 3840];
const PANORAMA_WIDTHS = [...WIDTHS, 5120];
const RATIO_16_9 = 2560 / 1441; // generated files' actual aspect ratio
const RATIO_PANORAMA = 2560 / 1089;

const srcSetFor = (name, widths = WIDTHS) =>
  widths.map((w) => `assets/entrance/${name}-${w}.webp ${w}w`).join(', ');

// Layers are sized to cover the stage, so on tall screens an image renders
// at the stage's height times its ratio, far wider than the viewport: on a
// portrait phone only a ~quarter-wide slice of each photo is on screen.
// `sizes` reports that true rendered width, so 3x phones get the 3840 file
// (5120 for the panorama) and the slice they see stays sharp.
const SIZES_16_9 = '(max-aspect-ratio: 16/9) 178vh, 100vw';
const SIZES_PANORAMA = '(max-aspect-ratio: 47/20) 235vh, 100vw';

export const ENTRANCE_SCENES = [
  {
    id: 'path',
    srcSet: srcSetFor('entrance-01'),
    sizes: SIZES_16_9,
    ratio: RATIO_16_9,
    alt: 'Illuminated garden path leading to the open front doors of a luxury home at dusk',
    handoff: { cx: 0.5, cy: 0.533, w: 0.36, fade: [0.5, 1] },
  },
  {
    id: 'threshold',
    srcSet: srcSetFor('entrance-02'),
    sizes: SIZES_16_9,
    ratio: RATIO_16_9,
    // Aligned on the statue. Over `fade`, the Buddha photo opens out from
    // the statue (see `statue` below) to fill the frame.
    handoff: { cx: 0.4715, cy: 0.532, w: 0.313, fade: [0.3, 0.8] },
  },
  {
    id: 'buddha',
    srcSet: srcSetFor('entrance-03'),
    sizes: SIZES_16_9,
    ratio: RATIO_16_9,
    // The garden and doorway photos each show a different statue in the
    // distance. This photo's statue is laid over theirs from the very first
    // frame (positioned by the handoffs above, masked to the statue and its
    // panel), so only this Buddha is ever seen.
    statue: true,
    // Gentle final push toward the statue before the camera turns.
    push: { fx: 0.5, fy: 0.4, scale: 1.08 },
  },
  {
    id: 'relief-wall',
    srcSet: srcSetFor('entrance-06', PANORAMA_WIDTHS),
    sizes: SIZES_PANORAMA,
    ratio: RATIO_PANORAMA,
    // Mounted as the room's right-hand wall at the photo's natural framing,
    // so the whole sculpture is seen as in the original from the moment it
    // swings into view. The camera drifts from the lotuses toward the face;
    // on narrow screens that drift becomes a pan across the sculpture.
    // Starts on the photo's left side (its small Buddha and the staircase)
    // and drifts toward the sculpted face as the Hero text appears.
    focus: { from: 0.4, to: 0.75, fy: 0.5 },
    scale: 1.04,
    // Grows by this factor from the start of the turn to the end of the
    // intro, pushing in toward the sculpted face.
    grow: 1.35,
  },
];

// First frame, also preloaded by the Preloader so the intro opens fully drawn.
// index.html preloads it too (with the same srcset/sizes, written out there),
// so keep the two in sync if this image changes.
export const ENTRANCE_FIRST = ENTRANCE_SCENES[0];
