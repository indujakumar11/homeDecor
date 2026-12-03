// Home-page entrance intro: the client-supplied walk-through photographs, in
// walking order: garden path -> through the front door to the Buddha -> turn
// right to the relief wall. WebP files are generated from the untouched originals by
// scripts/generate-entrance-images.mjs.
//
// `handoff` describes where the NEXT shot's full frame sits inside this one,
// measured from matching landmarks in both photos (the Buddha statue seen
// through the front door in 01, and the same statue close up in 03): its
// centre (cx, cy) and its width (w), all as fractions of this image.
// EntranceIntro zooms this image toward that region and opens the next shot
// out around the statue at the exact scale/offset where the two overlap, so
// the change of photo reads as one continuous forward camera move through
// the doorway rather than a cut. `fade` is the part of the zoom (0-1) over
// which the next shot opens out to fill the frame.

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
// and the slice they see stays sharp. The garden path asks for twice its
// rendered width on landscape screens: the camera zooms ~5x into its
// doorway, so desktops get the 3840 file too.
// The panorama is wider still, and phones see a narrow slice of it, so they
// get the 5120 file.
const SIZES_PATH = '(orientation: portrait) 178vh, 356vh';
const SIZES_16_9 = '(max-aspect-ratio: 16/9) 178vh, 100vw';
const SIZES_PANORAMA = '(max-aspect-ratio: 47/20) 235vh, 100vw';

export const ENTRANCE_SCENES = [
  {
    id: 'path',
    srcSet: srcSetFor('entrance-01'),
    sizes: SIZES_PATH,
    ratio: RATIO_16_9,
    alt: 'Illuminated garden path leading to the open front doors of a luxury home at dusk',
    // The Buddha photo's frame, aligned on the statue seen through the doors.
    handoff: { cx: 0.4883, cy: 0.558, w: 0.177, fade: [0.45, 0.92] },
  },
  {
    id: 'buddha',
    srcSet: srcSetFor('entrance-03'),
    sizes: SIZES_16_9,
    ratio: RATIO_16_9,
    // The garden photo shows the lobby in the distance, through the doors.
    // This photo is laid over it from the very first frame (positioned by
    // the handoff above), masked to the door opening, so the statue and the
    // sofa seen through the doors are this photo's from the start and never
    // change shape as the camera walks in.
    statue: true,
    // The door opening (inside the door leaves, lintel to threshold) in this
    // photo's coordinates, from Entrance 01's x 0.4455-0.559. The top and
    // bottom of this photo fall inside the opening, so those edges are its
    // own; `feather` softens the window on the inside (x, y).
    doorway: { x0: 0.258, x1: 0.899, y0: 0, y1: 1, feather: [0.015, 0.06] },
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
    // swings into view. Starts on the photo's left side (its small Buddha
    // and the staircase) and drifts toward the sculpted face as the Hero
    // text appears; on narrow screens that drift becomes a pan across the
    // sculpture.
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
