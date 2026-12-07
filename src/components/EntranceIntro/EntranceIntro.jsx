import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, getLenis, prefersReducedMotion } from '../../lib/smoothScroll';
import { ENTRANCE_DOOR, ENTRANCE_SCENES } from '../../data/entranceScenes';
import Hero from '../Hero/Hero';
import styles from './EntranceIntro.module.scss';

// Timeline in abstract "beats" (scroll progress units). The section's CSS
// height turns the total into scroll distance; each value is where a beat
// ends.
const DOOR_OPEN = [0.12, 0.95]; // the closed front door swings open
const WALK_FROM = 0.25; // the camera starts walking in as the doors open
const END_PATH = 2.4; // up the path and through the doorway to the statue
const END_SETTLE = 2.9; // settle in front of the Buddha
const END_TURN = 4.4; // turn right across the lobby to the relief wall
// The lobby photo fades in over the Buddha close-up over this much of the
// track, before the turn starts.
const LOBBY_FADE = 0.25;
const TOTAL = 6.9; // move toward the face, Hero text appears, held, hand off
// Crossing the threshold, where warm light from the lobby blooms.
const DOORWAY = 1.85;

// The Hero's lines rise in one after another over the relief wall, starting
// here; each takes HERO_LINE and starts HERO_STAGGER after the previous one.
// All in by ~5.9, leaving the rest of the track as a readable hold.
const HERO_FROM = 5.0;
const HERO_STAGGER = 0.1;
const HERO_LINE = 0.4;
// The header returns once the text is mostly in, not while it is a ghost.
const HEADER_FROM = HERO_FROM + 0.45;
// Landing snap (see below): from this share of the track (the Hero text
// nearly all in), a scroll that stops short of the Hero frame eases onto it.
// Not earlier: the slow approach to the sculpture should play at the
// visitor's own pace, not jump.
const LANDING_FROM = 0.86;
const LANDING_DURATION = 1.1;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const progress = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

// Zoom an image toward the region its successor occupies (see
// data/entranceScenes.js). Scaling about the fixed point f lands the
// handoff region exactly on the full frame at u = 1; the successor is drawn
// at the matching scale/offset so the two photos overlap pixel-for-pixel
// wherever their landmarks agree. x/y are fractions of the layer's size.
function zoomFrame({ cx, cy, w }, u) {
  const s = Math.pow(1 / w, u);
  const tx = (0.5 + (cx - 0.5) / (1 - w) - 0.5) * (1 - s);
  const ty = (0.5 + (cy - 0.5) / (1 - w) - 0.5) * (1 - s);
  return {
    current: { s, x: tx, y: ty },
    next: { s: w * s, x: (cx - 0.5) * s + tx, y: (cy - 0.5) * s + ty },
  };
}

// Clamp an offset (fraction of layer size) so the scaled layer's edges never
// come inside the area it has to cover.
function clampOffset(offset, scale, layerSize, areaSize) {
  const bound = Math.max(0, (scale * layerSize - areaSize) / 2) / layerSize;
  return Math.min(bound, Math.max(-bound, offset));
}

function computeFrame(p, stageW, stageH) {
  const [path, buddha, room] = ENTRANCE_SCENES;
  const layers = ENTRANCE_SCENES.map(() => ({ s: 1, x: 0, y: 0, o: 0 }));

  // The garden path walks in toward the doorway; the Buddha photo behind it
  // is seen through the door opening only (see .layer.path), and the door
  // frame and leaves dissolve as the camera passes through.
  if (p < END_PATH) {
    const u = progress(p, WALK_FROM, END_PATH);
    const z = zoomFrame(path.handoff, u);
    layers[0] = { ...z.current, o: 1 - smooth(path.passThrough[0], path.passThrough[1], u) };
    layers[1] = { ...z.next, o: 1 };
  } else {
    // Final push toward the statue, then held while the lobby takes over.
    const s = lerp(1, buddha.push.scale, smooth(0, 1, progress(p, END_PATH, END_SETTLE)));
    layers[1] = {
      s,
      x: (buddha.push.fx - 0.5) * (1 - s),
      y: (buddha.push.fy - 0.5) * (1 - s),
      o: 1,
      spot: 1,
    };
  }

  // The turn, inside the lobby photo. It appears under the Buddha close-up,
  // placed so its own (small) Buddha lies exactly beneath the close-up's
  // statue, and takes over around it: the close-up closes to the statue
  // alone (spot 1 -> 0), so the statue never changes. Then the camera turns
  // right across the room, as a visitor turns their head, carrying the
  // statue (pinned to the room) out of view to the left; then it walks
  // slowly toward the sculpted face.
  if (p >= END_SETTLE) {
    const r3 = buddha.ratio;
    const r6 = room.ratio;
    const L3 = Math.max(stageW, stageH * r3);
    const H3 = L3 / r3;
    const L6 = Math.max(stageW, stageH * r6);
    const H6 = L6 / r6;
    const ps = buddha.push.scale;
    const s3 = ps;
    const x3 = (buddha.push.fx - 0.5) * (1 - ps);
    const y3 = (buddha.push.fy - 0.5) * (1 - ps);
    const { cx, cy, w } = room.buddha;
    const hh = w * (r6 / r3); // the close-up's height, in lobby-photo fractions
    // Framing A: the lobby photo under the close-up; the screen centre in
    // lobby-photo fractions, and the zoom.
    const a = {
      s: (L3 * s3) / (w * L6),
      fx: cx - (x3 / s3) * w,
      fy: cy - (y3 / s3) * hh,
    };
    const turn = smooth(0, 1, progress(p, END_SETTLE + LOBBY_FADE, END_TURN));
    const walk = smooth(0, 1, progress(p, END_TURN, TOTAL));
    const from = p < END_TURN ? a : room.turned;
    const to = p < END_TURN ? room.turned : room.final;
    const t = p < END_TURN ? turn : walk;
    const s = Math.exp(lerp(Math.log(from.s), Math.log(to.s), t));
    const fx = lerp(from.fx, to.fx, t);
    const fy = lerp(from.fy, to.fy, t);
    const x6 = clampOffset((0.5 - fx) * s, s, L6, stageW);
    const y6 = clampOffset((0.5 - fy) * s, s, H6, stageH);
    layers[2] = { s, x: x6, y: y6, o: 1 };

    // The close-up, pinned to the lobby photo: same scale and place as its
    // statue in the room, wherever the camera turns.
    const s3r = (s * w * L6) / L3;
    const x3r = (x6 * L6 + (cx - 0.5) * s * L6) / L3;
    const y3r = (y6 * H6 + (cy - 0.5) * s * H6) / H3;
    // Gone once the statue and its soft edge (to 73% of the photo) have
    // turned out of view on the left.
    const rightEdge = x3r * L3 + (0.73 - 0.5) * s3r * L3;
    layers[1] = {
      s: s3r,
      x: x3r,
      y: y3r,
      o: rightEdge > -stageW / 2 ? 1 : 0,
      spot: 1 - smooth(END_SETTLE, END_SETTLE + LOBBY_FADE, p),
    };
  }

  // The closed door: both leaves swing inward on their hinges, darkening as
  // they turn from the light, and are gone by the time the walk-in is well
  // under way.
  const open = smooth(DOOR_OPEN[0], DOOR_OPEN[1], p);
  const doorAngle = 84 * open;

  return {
    layers,
    door: {
      angle: doorAngle,
      shade: 0.55 * Math.sin((doorAngle * Math.PI) / 180),
      o: (1 - smooth(DOOR_OPEN[1] - 0.1, DOOR_OPEN[1] + 0.12, p)) * layers[0].o,
    },
    // Gaze lifts from the path to the doorway.
    tiltX: 2 * (1 - progress(p, 0, END_PATH)),
    brand: 1 - smooth(0, 0.45, p),
    brandShift: -40 * smooth(0, 0.6, p),
    // Warm light spilling out as the camera crosses the threshold.
    bloom: 0.55 * smooth(DOORWAY - 0.8, DOORWAY, p) * (1 - smooth(DOORWAY, DOORWAY + 0.8, p)),
    // Hero text over the sculpture: a soft scrim behind it, then each line.
    heroScrim: smooth(HERO_FROM - 0.2, HERO_FROM + 0.5, p),
    heroLines: (count) => Array.from({ length: count }, (_, i) => {
      const from = HERO_FROM + i * HERO_STAGGER;
      return smooth(from, from + HERO_LINE, p);
    }),
    // In the last moment the frame's lower edge melts into the page below, so
    // the photo scrolls away into the homepage instead of ending on an edge.
    melt: smooth(TOTAL - 0.4, TOTAL, p),
  };
}

// Full intro, or a single still frame for reduced motion, data-saver and
// clearly low-end devices.
function detectMode() {
  if (prefersReducedMotion()) return 'still';
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  if (nav.connection?.saveData) return 'still';
  if (nav.deviceMemory && nav.deviceMemory <= 2) return 'still';
  if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) return 'still';
  return 'cinematic';
}

const layerTransform = ({ s, x, y }) =>
  `translate3d(${(x * 100).toFixed(3)}%, ${(y * 100).toFixed(3)}%, 0) scale(${s.toFixed(4)})`;

const setLayer = (el, layer) => {
  if (!el) return;
  el.style.transform = layerTransform(layer);
  el.style.opacity = layer.o.toFixed(3);
  el.style.visibility = layer.o > 0.001 ? 'visible' : 'hidden';
  if (layer.spot !== undefined) el.style.setProperty('--spot', layer.spot.toFixed(4));
};

// A door leaf's box (fractions of the garden photo) and its slice of the
// closed-door crop, as CSS.
function leafStyle({ x0, w }, side) {
  const { crop, leaves, src } = ENTRANCE_DOOR;
  const cw = crop.x1 - crop.x0;
  const ch = crop.y1 - crop.y0;
  const pct = (v) => `${(v * 100).toFixed(3)}%`;
  return {
    left: pct(x0),
    top: pct(leaves.y0),
    width: pct(w),
    height: pct(leaves.h),
    transformOrigin: side === 'left' ? '0% 50%' : '100% 50%',
    backgroundImage: `url(${src})`,
    backgroundSize: `${pct(cw / w)} ${pct(ch / leaves.h)}`,
    backgroundPosition: `${pct((crop.x0 - x0) / (w - cw))} ${pct((crop.y0 - leaves.y0) / (leaves.h - ch))}`,
  };
}

const EntranceStage = ({ mode }) => {
  const cinematic = mode === 'cinematic';
  // The first frame's photos (and the door) load up front; the lobby photo
  // follows once they are on screen.
  const [loadRest, setLoadRest] = useState(false);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cameraRef = useRef(null);
  const rigRef = useRef(null);
  const leafRefs = useRef([]);
  const leafShadeRefs = useRef([]);
  const layerRefs = useRef([]);
  const brandRef = useRef(null);
  const bloomRef = useRef(null);
  const heroRef = useRef(null);
  const heroScrimRef = useRef(null);
  const meltRef = useRef(null);
  const triggerRef = useRef(null);

  // The first frame is the garden photo, the closed door leaves over it and
  // the Buddha photo behind them; the view stays hidden until all three are
  // decoded, so nothing pops in after it appears.
  const [firstFrameReady, setFirstFrameReady] = useState(!cinematic);
  const pendingFirst = useRef(new Set(cinematic ? ['path', 'statue', 'door'] : []));
  const markReady = (key) => {
    const pending = pendingFirst.current;
    if (!pending.delete(key) || pending.size) return;
    setFirstFrameReady(true);
  };
  const whenDecoded = (img, key) => {
    if (!img) return;
    Promise.resolve(img.decode?.()).catch(() => {}).then(() => markReady(key));
  };

  const handleFirstLoad = () => {
    if (!cinematic) return;
    setLoadRest(true);
    ScrollTrigger.refresh();
  };

  // Decode each later image as soon as it arrives, rather than at the moment
  // it first appears mid-scroll (which can cost a visible blank frame).
  const decodeAhead = (e) => {
    e.currentTarget.decode?.().catch(() => {});
  };

  useEffect(() => {
    // A cached first image can finish before React attaches onLoad.
    const [first, statue] = layerRefs.current;
    if (first?.complete) {
      handleFirstLoad();
      whenDecoded(first, 'path');
    }
    if (cinematic && statue?.complete) whenDecoded(statue, 'statue');
    // The door leaves are CSS backgrounds: load (and decode) the crop here.
    if (cinematic) {
      const door = new Image();
      door.onload = () => whenDecoded(door, 'door');
      door.onerror = () => markReady('door');
      door.src = ENTRANCE_DOOR.src;
    }
    // Failed images reveal the view at once (onError). This only caps the
    // wait on a very slow connection; the brand title shows meanwhile.
    const fallback = setTimeout(() => setFirstFrameReady(true), 12000);
    return () => clearTimeout(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The stage's size in px for the SCSS (--sw/--sh), in place of container
  // query units, which older phone browsers lack.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const sync = () => {
      stage.style.setProperty('--sw', `${stage.clientWidth}px`);
      stage.style.setProperty('--sh', `${stage.clientHeight}px`);
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useGSAP(() => {
    if (!cinematic) return;

    const stage = stageRef.current;
    const wideScreen = window.matchMedia('(min-width: 768px)');
    const proxy = { p: 0 };

    const render = () => {
      const f = computeFrame(proxy.p, stage.clientWidth, stage.clientHeight);
      f.layers.forEach((layer, i) => setLayer(layerRefs.current[i], layer));

      // The door leaves ride on the garden photo.
      const rig = rigRef.current;
      rig.style.transform = layerTransform(f.layers[0]);
      rig.style.opacity = f.door.o.toFixed(3);
      rig.style.visibility = f.door.o > 0.001 ? 'visible' : 'hidden';
      leafRefs.current.forEach((leaf, i) => {
        leaf.style.transform = `rotateY(${(i === 0 ? f.door.angle : -f.door.angle).toFixed(3)}deg)`;
      });
      leafShadeRefs.current.forEach((shade) => { shade.style.opacity = f.door.shade.toFixed(3); });

      // Opening gaze tilt only on larger screens; phones get the flat move.
      cameraRef.current.style.transform = wideScreen.matches
        ? `scale(1.04) rotateX(${f.tiltX.toFixed(3)}deg)`
        : 'none';

      brandRef.current.style.opacity = f.brand.toFixed(3);
      brandRef.current.style.transform = `translate3d(0, ${f.brandShift.toFixed(1)}px, 0)`;
      brandRef.current.style.visibility = f.brand > 0.001 ? 'visible' : 'hidden';
      bloomRef.current.style.opacity = f.bloom.toFixed(3);
      heroScrimRef.current.style.opacity = f.heroScrim.toFixed(3);
      const lines = heroRef.current ? [...heroRef.current.children] : [];
      f.heroLines(lines.length).forEach((t, i) => {
        lines[i].style.opacity = t.toFixed(3);
        lines[i].style.transform = t >= 1 ? 'none' : `translate3d(0, ${((1 - t) * 36).toFixed(1)}px, 0)`;
        // Not clickable (e.g. the CTA) until it has actually appeared.
        lines[i].style.pointerEvents = t > 0.5 ? 'auto' : 'none';
      });
      meltRef.current.style.opacity = f.melt.toFixed(3);
    };

    render();
    const resizeObserver = new ResizeObserver(render);
    resizeObserver.observe(stage);

    const tween = gsap.to(proxy, {
      p: TOTAL,
      ease: 'none',
      onUpdate: render,
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top top',
        // Where the sticky stage releases. Not 'bottom bottom': on phones the
        // stage (full-screen height) is taller than the window while the
        // browser's toolbars show.
        end: () => `+=${sectionRef.current.offsetHeight - stage.offsetHeight}`,
        scrub: 0.5,
        onRefresh: render,
      },
    });
    triggerRef.current = tween.scrollTrigger;

    // Landing snap. With a short track, scroll momentum tends to stop
    // in-between: just short of the Hero frame (text not fully in), or with
    // the frame half scrolled away. When scrolling stops there, ease onto the
    // nearest clean position: the full Hero frame, or the homepage content
    // right after it. Only snaps forward into the Hero when the visitor was
    // scrolling down, so scrolling back up through the intro isn't fought.
    let lastY = window.scrollY;
    let direction = 1;
    const trackDirection = () => {
      const y = window.scrollY;
      if (y !== lastY) direction = y > lastY ? 1 : -1;
      lastY = y;
    };
    const land = () => {
      const st = tween.scrollTrigger;
      if (!st) return;
      const y = window.scrollY;
      const vh = stage.offsetHeight;
      const heroFrame = st.end;
      const pageStart = st.end + vh; // frame fully scrolled away
      let target = null;
      if (y > st.start + (st.end - st.start) * LANDING_FROM && y < heroFrame - 2) {
        if (direction > 0) target = heroFrame;
      } else if (y > heroFrame + 2 && y < pageStart - 2) {
        target = y - heroFrame < vh / 2 ? heroFrame : pageStart;
      }
      if (target === null) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target, { duration: LANDING_DURATION });
      else window.scrollTo({ top: target, behavior: 'smooth' });
    };
    window.addEventListener('scroll', trackDirection, { passive: true });
    ScrollTrigger.addEventListener('scrollEnd', land);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', trackDirection);
      ScrollTrigger.removeEventListener('scrollEnd', land);
      triggerRef.current = null;
    };
  }, { scope: sectionRef, dependencies: [cinematic] });

  // While the walk-through plays the site header stays hidden (see
  // Navbar.module.scss); it returns as the Hero text appears over the
  // sculpture. data-intro-end tells the Navbar where the intro finishes, so
  // its hide-on-scroll-down only kicks in past that point.
  useGSAP(() => {
    const root = document.documentElement;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const setActive = (on) => {
      if (on) root.dataset.intro = 'active';
      else delete root.dataset.intro;
    };
    const publishEnd = () => {
      const end = cinematic
        ? section.offsetTop + section.offsetHeight - stage.offsetHeight
        : section.offsetTop + section.offsetHeight;
      root.dataset.introEnd = String(Math.round(end));
    };
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: cinematic
        ? () => `+=${(section.offsetHeight - stage.offsetHeight) * (HEADER_FROM / TOTAL)}`
        : 'bottom top',
      onToggle: (self) => setActive(self.isActive),
      onRefresh: publishEnd,
    });
    publishEnd();
    setActive(window.scrollY < trigger.end || !trigger.end);
    return () => {
      trigger.kill();
      setActive(false);
      delete root.dataset.introEnd;
    };
  }, { dependencies: [cinematic] });

  // "Scroll to Enter" plays the walk-through for the visitor.
  const scrollToEnd = () => {
    const section = sectionRef.current;
    if (!section) return;
    const target = triggerRef.current?.end ?? section.offsetTop + section.offsetHeight;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(target, {
        duration: cinematic ? 3.5 : 1.2,
        easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
      });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  const renderLayer = (scene, i) => {
    // The garden and Buddha photos make up the first frame, so they load up
    // front, at the same priority; the lobby photo follows.
    const firstFrame = i === 0 || (cinematic && scene.statue);
    const load = firstFrame || loadRest;
    const firstKey = i === 0 ? 'path' : 'statue';
    const onLoad = (e) => {
      if (i === 0) handleFirstLoad();
      if (firstFrame) whenDecoded(e.currentTarget, firstKey);
      else decodeAhead(e);
    };
    const role = !cinematic ? '' : [styles.path, styles.statue, styles.room][i];
    return (
      <img
        key={scene.id}
        ref={(el) => { layerRefs.current[i] = el; }}
        className={`${styles.layer} ${role}`}
        style={{ '--ratio': scene.ratio }}
        srcSet={load ? scene.srcSet : undefined}
        sizes={scene.sizes}
        alt={i === 0 ? scene.alt : ''}
        aria-hidden={i === 0 ? undefined : true}
        decoding="async"
        fetchPriority={firstFrame ? 'high' : 'low'}
        draggable={false}
        onLoad={onLoad}
        onError={firstFrame ? () => markReady(firstKey) : undefined}
      />
    );
  };

  const [pathScene, buddhaScene, roomScene] = ENTRANCE_SCENES;

  return (
    <section
      ref={sectionRef}
      className={`${styles.intro} ${cinematic ? '' : styles.still}`}
      aria-label="Welcome to Black Shades Home Decors"
    >
      <div ref={stageRef} className={styles.stage}>
        <div className={`${styles.view} ${firstFrameReady ? '' : styles.waiting}`}>
          <div ref={cameraRef} className={styles.camera}>
            {cinematic && renderLayer(roomScene, 2)}
            {cinematic && renderLayer(buddhaScene, 1)}
            {renderLayer(pathScene, 0)}
            {cinematic && (
              <div ref={rigRef} className={styles.doorRig} style={{ '--ratio': pathScene.ratio }} aria-hidden="true">
                {['left', 'right'].map((side, i) => (
                  <div
                    key={side}
                    ref={(el) => { leafRefs.current[i] = el; }}
                    className={styles.leaf}
                    style={leafStyle(ENTRANCE_DOOR.leaves[side], side)}
                  >
                    <div ref={(el) => { leafShadeRefs.current[i] = el; }} className={styles.leafShade} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div ref={bloomRef} className={styles.bloom} aria-hidden="true" />
        <div className={styles.vignette} aria-hidden="true" />

        <div ref={brandRef} className={styles.brand}>
          <p className={styles.brandName}>
            <span className={styles.brandMain}>Black Shades</span>
            <span className={styles.brandRule} aria-hidden="true" />
            <span className={styles.brandSub}>Home Decors</span>
          </p>
          <button type="button" className={styles.scrollCue} onClick={scrollToEnd}>
            <span>Scroll to Enter</span>
            <span className={styles.cueTrack} aria-hidden="true">
              <span className={styles.cueDot} />
            </span>
          </button>
        </div>

        {cinematic && <div ref={heroScrimRef} className={styles.heroScrim} aria-hidden="true" />}
        <div ref={meltRef} className={styles.melt} aria-hidden="true" />

        {/* The homepage Hero, revealed over the relief sculpture on scroll. */}
        {cinematic && (
          <div className={styles.heroOverlay}>
            <div className={`container ${styles.heroInner}`}>
              <Hero overlay contentRef={heroRef} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

// The homepage opening: the walk-through, ending on the Hero over the relief
// sculpture. When the intro is a still (reduced motion etc.), the Hero
// follows as its own section instead.
const EntranceIntro = () => {
  const [mode] = useState(detectMode);
  return (
    <>
      <EntranceStage mode={mode} />
      {mode !== 'cinematic' && <Hero />}
    </>
  );
};

export default EntranceIntro;
