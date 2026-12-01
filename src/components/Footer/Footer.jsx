import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../common/Logo';
import { Phone, Mail, MapPin, ArrowUp } from 'lucide-react';
import { getLenis } from '../../lib/smoothScroll';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './Footer.module.scss';

const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Selected Projects', href: '/projects' },
  { name: 'Process & Method', href: '/process' },
  { name: 'Contact Us', href: '/contact' },
];

const SERVICE_LINKS = [
  'Custom Murals & Relief Walls',
  'FRP & Fiberglass Sculptures',
  'Marble Stone Powder Sculptures',
  '3D Parametric & Bespoke Designs',
  'Interior Décor & Execution',
  'Signage & Pylon Boards',
  'Commercial & Corporate Interiors',
  'Warehouse & Supermarket Solutions',
  'Concept to Completion Turnkey Projects'
];

const Footer = ({ onOpenConsultation }) => {
  const footerRef = useScrollReveal({ selector: `.${styles.brandCol}, .${styles.navCol}, .${styles.servicesCol}, .${styles.contactCol}`, y: 20, start: 'top 95%' });

  const scrollToTop = () => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer ref={footerRef} className={styles.footer}>
      {/* Top Gold Border Accent */}
      <div className={styles.topGoldBar} />

      <div className="container">
        <div className={styles.footerMainGrid}>
          {/* Column 1: Brand Info & Monogram */}
          <div className={styles.brandCol}>
            <Logo size="medium" showTagline={true} />
            
            <p className={styles.brandMission}>
              Transforming residential, commercial, and industrial spaces with custom murals, sculptures, architectural décor, and complete turnkey execution.
            </p>

            <div className={styles.brandSignature}>
              <span className={styles.sigTag}>WE DESIGN • WE SCULPT • WE CREATE</span>
            </div>

            {/* Social Channels */}
            <div className={styles.socialRow}>
              {/* Instagram */}
              <a 
                href="https://www.instagram.com/black_shades_homedecors/"
                target="_blank" 
                rel="noopener noreferrer" 
                className={styles.socialBtn}
                aria-label="Follow Black Shades on Instagram"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
              {/* Facebook */}
              <a 
                href="https://www.facebook.com/profile.php?id=100079780841409"
                target="_blank" 
                rel="noopener noreferrer" 
                className={styles.socialBtn}
                aria-label="Follow Black Shades on Facebook"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div className={styles.navCol}>
            <h2 className={styles.colTitle}>EXPLORE</h2>
            <ul className={styles.linksList}>
              {NAV_LINKS.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.href} 
                    className={styles.footerLink}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services Directory */}
          <div className={styles.servicesCol}>
            <h2 className={styles.colTitle}>WHAT WE DO</h2>
            <ul className={styles.linksList}>
              {SERVICE_LINKS.map((svc) => (
                <li key={svc}>
                  <Link 
                    to="/services" 
                    className={styles.footerLink}
                  >
                    {svc}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className={styles.contactCol}>
            <h2 className={styles.colTitle}>CONTACT STUDIO</h2>
            
            <div className={styles.footerContactList}>
              <a
                href="tel:+919790838319"
                className={styles.footerContactItem}
                aria-label="Call Black Shades at +91 97908 38319"
              >
                <Phone size={16} className={styles.fIcon} />
                <span>+91 97908 38319</span>
              </a>

              <a href="mailto:blackshadeshomedecors@gmail.com" className={styles.footerContactItem}>
                <Mail size={16} className={styles.fIcon} />
                <span>blackshadeshomedecors@gmail.com</span>
              </a>

              <div className={styles.footerContactItem}>
                <MapPin size={16} className={styles.fIcon} />
                <span>Chennai & Surrounding Areas, Tamil Nadu</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className={styles.bottomBar}>
          <p className={styles.copyrightText}>
            © 2026 <strong>Black Shades Home Decors</strong>. All Rights Reserved.
          </p>

          <div className={styles.bottomRight}>
            <span className={styles.cityTag}>Based in Chennai, India</span>
            <button 
              type="button" 
              onClick={scrollToTop} 
              className={styles.backToTopBtn}
              aria-label="Scroll back to top"
            >
              <span>Back to Top</span>
              <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
