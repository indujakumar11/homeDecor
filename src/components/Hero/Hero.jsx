import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, Eye } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap, getLenis } from '../../lib/smoothScroll';
import styles from './Hero.module.scss';

// The headline block, shared by both Hero forms. Its direct children are the
// lines the EntranceIntro reveals one by one in the overlay form.
const HeroContent = ({ className, contentRef }) => {
  const navigate = useNavigate();
  return (
    <div ref={contentRef} className={className}>
      {/* Brand Monogram Tag */}
      <div className={styles.brandBadge}>
        <span className={styles.badgeLine}></span>
        <span className={styles.badgeText}>WE DESIGN • WE SCULPT • WE CREATE</span>
        <span className={styles.badgeLine}></span>
      </div>

      {/* Company name: the page's main heading for search engines and screen
          readers (the brand is what people search for); styled as the small
          line above the headline. */}
      <h1 className={styles.companySubheader}>
        <span className={styles.blackShades}>BLACK SHADES</span>{' '}
        <span className={styles.decorDot} aria-hidden="true">•</span>{' '}
        <span className={styles.homeDecors}>HOME DECORS</span>
      </h1>

      {/* Main Headline */}
      <p className={styles.headline}>
        Spaces That <span className="gold-text">Inspire.</span>
      </p>

      {/* Supporting Text */}
      <p className={styles.subtext}>
        We design, sculpt and create distinctive spaces through premium décor, custom craftsmanship and complete interior solutions across Chennai & beyond.
      </p>

      {/* CTA Group */}
      <div className={styles.ctaGroup}>
        <button
          type="button"
          className={`btn btn-outline-gold ${styles.secondaryCta}`}
          onClick={() => navigate('/projects')}
        >
          <Eye size={16} />
          <span>Explore Our Work</span>
        </button>
      </div>
    </div>
  );
};

// overlay: just the text, left-aligned, laid over the EntranceIntro's final
// scene (the intro reveals it on scroll via contentRef).
// Otherwise: a standalone section, used when the intro is shown as a still
// (reduced motion etc.), with its own entrance animation.
const Hero = ({ overlay = false, contentRef }) => {
  const sectionRef = useRef(null);
  const ownContentRef = useRef(null);

  const handleScrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(el, { offset: -80 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useGSAP(() => {
    if (overlay) return undefined;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(ownContentRef.current.children, {
        opacity: 0,
        y: 18,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', once: true },
      });
    });

    return () => mm.revert();
  }, { scope: sectionRef, dependencies: [overlay] });

  if (overlay) {
    return <HeroContent className={`${styles.heroContent} ${styles.overlayContent}`} contentRef={contentRef} />;
  }

  return (
    <section id="home" ref={sectionRef} className={styles.heroSection}>
      <div className={styles.heroBgWrapper}>
        <div className="grid-bg-overlay" />
      </div>

      {/* Decorative Architectural Corner Accents */}
      <div className={styles.cornerTopLeft}></div>
      <div className={styles.cornerTopRight}></div>
      <div className={styles.cornerBottomLeft}></div>
      <div className={styles.cornerBottomRight}></div>

      <div className={`container ${styles.heroContainer}`}>
        <HeroContent className={styles.heroContent} contentRef={ownContentRef} />
      </div>

      {/* Subtle Animated Scroll Indicator */}
      <button
        type="button"
        className={styles.scrollIndicator}
        onClick={() => handleScrollToSection('showcase')}
        aria-label="Scroll to explore the site"
      >
        <span className={styles.scrollLabel}>SCROLL TO EXPLORE</span>
        <div className={styles.scrollIconWrapper}>
          <ArrowDown size={14} className={styles.bounceArrow} />
        </div>
      </button>
    </section>
  );
};

export default Hero;
