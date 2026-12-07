// Home-page entrance intro: the client-supplied walk-through photographs, in
// walking order: the closed front door opens -> through the doorway to the
// Buddha -> turn right inside the same lobby to the relief wall. WebP files
// are generated from the untouched originals by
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
// The lobby panorama starts zoomed ~3x onto its small Buddha (see `buddha`
// below), so every screen gets the 5120 file.
const SIZES_PATH = '(orientation: portrait) 178vh, 356vh';
const SIZES_16_9 = '(max-aspect-ratio: 16/9) 178vh, 100vw';
const SIZES_PANORAMA = '(max-aspect-ratio: 47/20) 470vh, 300vw';

// The closed front door: the two door leaves, cropped from the closed-door
// photo (same framing as the garden path photo) at x 0.3997-0.6047,
// y 0.3503-0.6797 of it. EntranceIntro hinges each leaf on the door frame
// and swings it open. Leaf rectangles are in the garden photo's fractions.
export const ENTRANCE_DOOR = {
  src: 'assets/entrance/entrance-00-door.webp',
  crop: { x0: 0.3997, x1: 0.6047, y0: 0.3503, y1: 0.6797 },
  leaves: {
    left: { x0: 0.4143, w: 0.0877 },
    right: { x0: 0.502, w: 0.088 },
    y0: 0.3628,
    h: 0.3082,
  },
};

export const ENTRANCE_SCENES = [
  {
    id: 'path',
    srcSet: srcSetFor('entrance-01'),
    sizes: SIZES_PATH,
    ratio: RATIO_16_9,
    alt: 'Illuminated garden path leading to the front doors of a luxury home at dusk',
    // The Buddha photo's frame, aligned on the statue seen through the doors.
    handoff: { cx: 0.4883, cy: 0.558, w: 0.177 },
    // The lobby is seen only through the door opening (inside the open door
    // leaves, over the Buddha photo's frame): x 0.4455-0.559, y 0.4695-0.6465.
    // Out of it, the door frame and leaves dissolve over this part of the walk.
    passThrough: [0.8, 1],
  },
  {
    id: 'buddha',
    srcSet: srcSetFor('entrance-03'),
    sizes: SIZES_16_9,
    ratio: RATIO_16_9,
    // Sits behind the garden photo from the very first frame (positioned by
    // the handoff above), seen through its door opening, so the statue and
    // the sofa seen through the doors are this photo's from the start.
    statue: true,
    // Gentle final push toward the statue before the camera turns.
    push: { fx: 0.5, fy: 0.4, scale: 1.08 },
  },
  {
    id: 'relief-wall',
    srcSet: srcSetFor('entrance-06', PANORAMA_WIDTHS),
    sizes: SIZES_PANORAMA,
    ratio: RATIO_PANORAMA,
    // The whole lobby: the Buddha on its left, the staircase, and the
    // relief wall on the right. The turn happens inside this one photo: it
    // takes over around the Buddha close-up's statue (which stays on screen,
    // pinned to this photo, until the turn carries it out of view), then the
    // camera turns right across the room to the sculpture, like a visitor
    // turning their head, and walks slowly toward the face.
    // buddha: where the Buddha photo's full frame sits in this one, measured
    // on the statue (centre cx, cy; width w; fractions of this photo).
    buddha: { cx: 0.156, cy: 0.5856, w: 0.275 },
    // Camera framings: centre (fx, fy) and zoom (s, 1 = cover the screen),
    // at the end of the turn and at the end of the intro.
    // The turn ends on the whole relief wall; the camera then closes in on
    // the face slowly, over the rest of the intro.
    turned: { fx: 0.6, fy: 0.5, s: 1.25 },
    final: { fx: 0.74, fy: 0.48, s: 1.8 },
  },
];

// First frame, also preloaded by the Preloader so the intro opens fully drawn.
// index.html preloads it too (with the same srcset/sizes, written out there),
// so keep the two in sync if this image changes.
export const ENTRANCE_FIRST = ENTRANCE_SCENES[0];
