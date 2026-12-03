import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, getLenis, prefersReducedMotion } from '../../lib/smoothScroll';
import { ENTRANCE_SCENES } from '../../data/entranceScenes';
import Hero from '../Hero/Hero';
import styles from './EntranceIntro.module.scss';

// Timeline in abstract "beats" (scroll progress units). The section's CSS
// height turns the total into scroll distance; each value is where a beat
// ends.
const END_PATH = 2.4; // 01 -> 03: up the garden path, through the doors to the statue
const END_SETTLE = 2.9; // 03: settle in front of the Buddha
const END_TURN = 4.2; // turn right, 90 degrees, to face the relief wall
const TOTAL = 6.9; // 05: walk toward the face, Hero text appears, held, hand off
// Crossing the threshold, where warm light from the lobby blooms.
const DOORWAY = 1.6;

// The Hero's lines rise in one after another over the relief wall, starting
// here; each takes HERO_LINE and starts HERO_STAGGER after the previous one.
// All in by ~5.9, leaving the rest of the track as a readable hold.
const HERO_FROM = 5.0;
const HERO_STAGGER = 0.1;
const HERO_LINE = 0.4;
// The header returns once the text is mostly in, not while it is a ghost.
const HEADER_FROM = HERO_FROM + 0.45;
// Landing snap (see below): from this share of the track, a scroll that
// stops short of the Hero frame eases onto it.
const LANDING_FROM = 0.68;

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
function zoomFrame({ cx, cy, w, fade }, u) {
  const s = Math.pow(1 / w, u);
  const tx = (0.5 + (cx - 0.5) / (1 - w) - 0.5) * (1 - s);
  const ty = (0.5 + (cy - 0.5) / (1 - w) - 0.5) * (1 - s);
  return {
    current: { s, x: tx, y: ty, o: 1 },
    next: { s: w * s, x: (cx - 0.5) * s + tx, y: (cy - 0.5) * s + ty, o: smooth(fade[0], fade[1], u) },
  };
}

// Clamp an offset (fraction of layer size) so the scaled layer's edges never
// come inside the area it has to cover.
function clampOffset(offset, scale, layerSize, areaSize) {
  const bound = Math.max(0, (scale * layerSize - areaSize) / 2) / layerSize;
  return Math.min(bound, Math.max(-bound, offset));
}

function computeFrame(p, stageW, stageH) {
  const [path, buddha, wall] = ENTRANCE_SCENES;
  const layers = ENTRANCE_SCENES.map(() => ({ s: 1, x: 0, y: 0, o: 0 }));

  // The Buddha photo (layer 1) is on screen from the first frame: laid
  // exactly over the lobby seen through the garden photo's front doors and
  // masked to the door opening (spot = 0), then, as the camera passes
  // through the doorway, opening out (spot -> 1) to fill the frame.
  if (p < END_PATH) {
    const z = zoomFrame(path.handoff, progress(p, 0, END_PATH));
    layers[0] = z.current;
    layers[1] = { ...z.next, o: 1, spot: z.next.o };
  } else {
    // Final push toward the statue, then held while the camera turns away.
    const s = lerp(1, buddha.push.scale, smooth(0, 1, progress(p, END_PATH, END_SETTLE)));
    layers[1] = {
      s,
      x: (buddha.push.fx - 0.5) * (1 - s),
      y: (buddha.push.fy - 0.5) * (1 - s),
      o: 1,
      spot: 1,
    };
  }

  // The relief wall is the room's right-hand wall (see the .wall rules),
  // shown at the photo's own framing from the moment it swings into view;
  // no zoom from here on, just a gentle pan along it.
  const layerW = Math.max(stageW, stageH * wall.ratio);
  const layerH = layerW / wall.ratio;
  const roomW = Math.max(stageW, 0.9 * stageH); // matches --room in the SCSS
  const { focus } = wall;
  // From the start of the turn to the end, the sculpture grows steadily as
  // the camera moves toward it.
  const s = wall.scale * lerp(1, wall.grow, smooth(0, 1, progress(p, END_SETTLE, TOTAL)));
  const visible = roomW / (s * layerW); // fraction of the photo's width in view
  const drift = smooth(0, 1, progress(p, END_SETTLE, TOTAL - 0.2));
  const fx = lerp(focus.from, focus.to, drift);
  const fy = lerp(focus.fy, focus.fyTo ?? focus.fy, drift);
  const cx = Math.min(1 - visible / 2, Math.max(visible / 2, fx));
  layers[2] = {
    s,
    x: clampOffset((0.5 - cx) * s, s, layerW, roomW),
    y: clampOffset((0.5 - fy) * s, s, layerH, stageH),
    o: 1,
  };

  // Camera yaw: a full 90-degree right turn from the Buddha wall to the relief
  // wall. The gaps that open above and below the receding corner mid-turn
  // are filled by each wall's blurred extension (see .fill), so the view
  // itself never zooms.
  const turn = 90 * smooth(0, 1, progress(p, END_SETTLE, END_TURN));
  const rad = (turn * Math.PI) / 180;

  return {
    layers,
    turn,
    // Walls darken toward the corner as they angle away from the camera.
    frontShade: Math.sin(rad),
    wallShade: turn > 0 ? Math.cos(rad) : 0,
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

// The Buddha photo's door-opening window (see .layer.statue): the doorway
// at spot = 0, opening out past every edge of the photo by spot = 1.
const DOOR_WINDOW = ENTRANCE_SCENES.find((scene) => scene.doorway).doorway;
const setDoorway = (el, spot) => {
  const t = spot; // already eased (see zoomFrame's fade)
  const pct = (v) => `${(v * 100).toFixed(2)}%`;
  const [fx, fy] = DOOR_WINDOW.feather;
  el.style.setProperty('--wx0', pct(lerp(DOOR_WINDOW.x0, -0.4, t)));
  el.style.setProperty('--wx1', pct(lerp(DOOR_WINDOW.x1, 1.4, t)));
  el.style.setProperty('--wy0', pct(lerp(DOOR_WINDOW.y0, -0.4, t)));
  el.style.setProperty('--wy1', pct(lerp(DOOR_WINDOW.y1, 1.4, t)));
  el.style.setProperty('--wfx', pct(lerp(fx, 0.2, t)));
  el.style.setProperty('--wfy', pct(lerp(fy, 0.2, t)));
};

const setLayer = (el, { s, x, y, o, spot }) => {
  if (!el) return;
  el.style.transform = `translate3d(${(x * 100).toFixed(3)}%, ${(y * 100).toFixed(3)}%, 0) scale(${s.toFixed(4)})`;
  el.style.opacity = o.toFixed(3);
  // Soft edges while a photo fades in over its predecessor, and for as long
  // as it is still smaller than the frame, so its edge never shows as a
  // rectangle or seam; sharp again once it fills the frame. While the statue
  // mask is closed (spot = 0) it does the softening instead.
  const feather = Math.max((1 - o) * 14, Math.max(0, 1 - s) * 32 * (spot ?? 1));
  el.style.setProperty('--feather', `${feather.toFixed(2)}%`);
  if (spot !== undefined) setDoorway(el, spot);
  el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
};

const EntranceStage = ({ mode }) => {
  const cinematic = mode === 'cinematic';
  // Only the first photo (and the statue photo layered over it) loads up
  // front; the rest follow once it's on screen.
  const [loadRest, setLoadRest] = useState(false);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const roomRef = useRef(null);
  const fillRefs = useRef([]);
  const cameraRef = useRef(null);
  const wallRef = useRef(null);
  const frontShadeRef = useRef(null);
  const wallShadeRef = useRef(null);
  const layerRefs = useRef([]);
  const brandRef = useRef(null);
  const bloomRef = useRef(null);
  const heroRef = useRef(null);
  const heroScrimRef = useRef(null);
  const meltRef = useRef(null);
  const triggerRef = useRef(null);

  // The first frame is two photos: the garden path and, through its doors,
  // the Buddha photo's lobby. The view stays hidden until both are decoded,
  // so the garden photo's own lobby (a different sofa) never flashes first.
  const [firstFrameReady, setFirstFrameReady] = useState(!cinematic);
  const pendingFirst = useRef(new Set(cinematic ? ['path', 'statue'] : []));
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

  // A cached first image can finish before React attaches onLoad.
  useEffect(() => {
    const [first, statue] = layerRefs.current;
    if (first?.complete) {
      handleFirstLoad();
      whenDecoded(first, 'path');
    }
    if (cinematic && statue?.complete) whenDecoded(statue, 'statue');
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

      // Opening gaze tilt only on larger screens; phones get the flat move.
      cameraRef.current.style.transform = wideScreen.matches
        ? `scale(1.04) rotateX(${f.tiltX.toFixed(3)}deg)`
        : 'none';

      // Always a 3D rotation (0deg until the turn) and the wall always
      // rendered — it sits edge-on, out of view, until the camera turns. Both
      // keep the browser from doing first-time setup (3D compositing,
      // decoding the panorama, rasterising the blurred fills) at the moment
      // the turn starts, which showed as a black frame.
      roomRef.current.style.transform = `rotateY(${f.turn.toFixed(3)}deg)`;
      frontShadeRef.current.style.opacity = f.frontShade.toFixed(3);
      wallShadeRef.current.style.opacity = f.wallShade.toFixed(3);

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
      if (lenis) lenis.scrollTo(target, { duration: 0.7 });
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
        duration: cinematic ? 2.8 : 1.2,
        easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
      });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  const renderLayer = (scene, i) => {
    // The statue photo is part of the first frame, so it loads up front, at
    // the same priority as the first photo.
    const firstFrame = i === 0 || (cinematic && scene.statue);
    const load = firstFrame || loadRest;
    const firstKey = i === 0 ? 'path' : 'statue';
    const onLoad = (e) => {
      if (i === 0) handleFirstLoad();
      if (firstFrame) whenDecoded(e.currentTarget, firstKey);
      else decodeAhead(e);
    };
    return (
      <img
        key={scene.id}
        ref={(el) => { layerRefs.current[i] = el; }}
        className={`${styles.layer} ${scene.statue ? styles.statue : ''}`}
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

  // Soft, blurred extension of a wall's photo, behind its sharp layers; only
  // its top and bottom ever show, mid-turn, filling the corner's gaps. It is
  // blurred anyway, so `sizes` asks for the smallest file (cheap to decode
  // and blur).
  const renderFill = (scene, i, load) => (
    <img
      ref={(el) => { fillRefs.current[i] = el; }}
      className={styles.fill}
      srcSet={load ? scene.srcSet : undefined}
      sizes="480px"
      onLoad={decodeAhead}
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
    />
  );

  // Front wall: the walk-in photos. Right wall: the relief-wall panorama.
  const frontScenes = cinematic ? ENTRANCE_SCENES.slice(0, -1) : ENTRANCE_SCENES.slice(0, 1);
  const wallScene = ENTRANCE_SCENES[ENTRANCE_SCENES.length - 1];

  return (
    <section
      ref={sectionRef}
      className={`${styles.intro} ${cinematic ? '' : styles.still}`}
      aria-label="Welcome to Black Shades Home Decors"
    >
      <div ref={stageRef} className={styles.stage}>
        <div className={`${styles.view} ${firstFrameReady ? '' : styles.waiting}`}>
          <div ref={roomRef} className={styles.room}>
            <div ref={cameraRef} className={styles.camera}>
              {cinematic && renderFill(frontScenes[frontScenes.length - 1], 0, true)}
              {frontScenes.map(renderLayer)}
              <div ref={frontShadeRef} className={styles.shade} aria-hidden="true" />
            </div>
            {cinematic && (
              <div ref={wallRef} className={styles.wall}>
                {renderFill(wallScene, 1, loadRest)}
                {renderLayer(wallScene, frontScenes.length)}
                <div ref={wallShadeRef} className={styles.shade} aria-hidden="true" />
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
