import React, { useRef } from 'react';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/smoothScroll';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { PROCESSES, PROCESS_TYPES } from '../../data/processData';
import styles from './Process.module.scss';

// Renders a title made of segments, `accent` ones in gold italic.
const Segments = ({ segments }) =>
  segments.map(({ t, accent }) => (accent ? <em key={t} className={styles.accent}>{t}</em> : t));

// One of the two processes (see data/processData.js): hero, step-by-step
// journey and, for interiors, the three assurance panels. A switch in the
// hero moves between the two processes.
const Process = ({ type, onSelectType, onOpenConsultation }) => {
  const data = PROCESSES[type];
  const isMural = type === 'mural';
  const heroRef = useRef(null);
  const heroContentRef = useRef(null);
  const stepsRef = useScrollReveal({ selector: `.${styles.step}`, y: 26, stagger: 0.08, start: 'top 85%' });
  const panelsRef = useScrollReveal({ selector: `.${styles.panel}`, y: 26, stagger: 0.12 });

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(heroContentRef.current.children, { opacity: 0, y: 24, duration: 0.8, stagger: 0.1, ease: 'power3.out' });
    });
    return () => mm.revert();
  }, { scope: heroRef });

  return (
    <>
      {/* --- Hero --------------------------------------------------------- */}
      <section ref={heroRef} className={`${styles.hero} ${isMural ? styles.heroMural : styles.heroInterior}`}>
        <img
          className={styles.heroImage}
          srcSet={data.hero.srcSet}
          sizes="(max-width: 767px) 200vw, 100vw"
          src={data.hero.src}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
        />
        <div className={styles.heroShade} aria-hidden="true" />

        <div className={`container ${styles.heroInner}`}>
          <div ref={heroContentRef} className={styles.heroContent}>
            <div className={styles.switcher} role="group" aria-label="Choose a process">
              {PROCESS_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`${styles.switchBtn} ${t === type ? styles.switchActive : ''}`}
                  aria-pressed={t === type}
                  onClick={() => onSelectType(t)}
                >
                  {PROCESSES[t].tabLabel}
                </button>
              ))}
            </div>

            <p className={styles.eyebrow}>
              <span>{data.eyebrow}</span>
              <span className={styles.eyebrowLine} aria-hidden="true" />
            </p>

            <h1 className={styles.heroTitle}>
              {data.title.map((line, i) => (
                <React.Fragment key={i}>
                  {i > 0 && ' '}
                  <span className={styles.titleLine}>
                    <Segments segments={line} />
                  </span>
                </React.Fragment>
              ))}
            </h1>

            <p className={styles.lead}>{data.lead}</p>

            <ul className={styles.features}>
              {data.features.map(({ icon: Icon, label }) => (
                <li key={label.join(' ')} className={styles.feature}>
                  <Icon size={34} strokeWidth={1.2} className={styles.featureIcon} aria-hidden="true" />
                  <span>
                    {label[0]}
                    <br />
                    {label[1]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* --- Journey ------------------------------------------------------- */}
      <section className={styles.journey}>
        <div className="container">
          {/* The site's shared section heading (global .section-header). */}
          <header className="section-header">
            <span className="eyebrow">{data.journey.eyebrow}</span>
            <h2 className="section-title">
              <Segments segments={data.journey.title} />
            </h2>
            {data.journey.subtitle && <p className="section-subtitle">{data.journey.subtitle}</p>}
          </header>

          <ol ref={stepsRef} className={`${styles.steps} ${isMural ? styles.stepsMural : styles.stepsInterior}`}>
            {data.steps.map(({ title, text, icon: Icon, image }, i) => (
              <li key={title} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {image ? (
                  <span className={styles.stepMedia}>
                    <img src={image} alt="" loading="lazy" decoding="async" />
                  </span>
                ) : (
                  <Icon className={styles.stepIcon} size={38} strokeWidth={1.2} aria-hidden="true" />
                )}
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.stepText}>{text}</p>
                {i < data.steps.length - 1 && (
                  <ChevronRight className={styles.stepChevron} size={22} strokeWidth={1.5} aria-hidden="true" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* --- Assurance panels (interior) -------------------------------- */}
      {data.panels && (
        <section className={styles.panelsSection}>
          <div ref={panelsRef} className={`container ${styles.panels}`}>
            {data.panels.map(({ title, image, points }) => (
              <article key={title.map((s) => s.t).join(' ')} className={styles.panel}>
                <img className={styles.panelImage} src={image} alt="" loading="lazy" decoding="async" />
                <div className={styles.panelBody}>
                  <h3 className={styles.panelTitle}>
                    {title.map(({ t, accent }) => (
                      <span key={t} className={accent ? styles.panelTitleGold : undefined}>
                        {t}
                      </span>
                    ))}
                  </h3>
                  <ul className={styles.panelPoints}>
                    {points.map((point) => (
                      <li key={point}>
                        <Check size={15} strokeWidth={2.4} className={styles.panelCheck} aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* --- Call to action ---------------------------------------------- */}
      <section className={styles.ctaSection}>
        <div className={`container ${styles.ctaRow}`}>
          <p className={styles.ctaPrompt}>Ready to begin step 01 for your space?</p>
          <button type="button" className="btn btn-primary-gold" onClick={onOpenConsultation}>
            <span>Book Your Initial Consultation</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
};

export default Process;
