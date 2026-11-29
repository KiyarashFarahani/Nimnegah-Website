'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import styles from './PortfolioSlider.module.css';
import FullscreenArtwork from '@/components/ui/FullscreenArtwork';
import SliderImage from '@/components/ui/SliderImage';

const works = [
  { file: 'نیم-نگاه.jpg', alt: 'طراحی پوستر مراسم شهادت حضرت ام‌البنین' },
  { file: '1405.jpg', alt: 'نمونه طراحی گرافیک نیم‌نگاه' },
  { file: 'نیم-نگاه (1).jpg', alt: 'نمونه پوستر هنری نیم‌نگاه' },
  { file: 'IMG_5522.MP4', alt: 'نمونه طراحی متحرک نیم‌نگاه', video: true },
  { file: 'نیم-نگاه (2).jpg', alt: 'نمونه طراحی پوستر نیم‌نگاه' },
  { file: 'IMG_5521.JPG', alt: 'نمونه اثر گرافیکی نیم‌نگاه' },
];
const assetUrl = (file: string) => `/images/slider/${encodeURIComponent(file)}`;
const number = (value: number) => value.toLocaleString('fa-IR');

export default function PortfolioSlider() {
  // Keep full turns so wrapping from the last work to the first stays smooth.
  const [step, setStep] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [preview, setPreview] = useState<{ element: HTMLDivElement; bounds: DOMRect } | null>(null);
  const viewerOpen = preview !== null;
  const [reducedMotion, setReducedMotion] = useState(true);
  const section = useRef<HTMLElement>(null);
  const swiped = useRef(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const inView = useInView(section, { amount: 0.35 });
  const active = ((step % works.length) + works.length) % works.length;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (hasInteracted || hovered || focused || viewerOpen || reducedMotion || !inView) return;
    const timer = window.setInterval(() => setStep((current) => current + 1), 2000);
    return () => window.clearInterval(timer);
  }, [hasInteracted, hovered, focused, viewerOpen, reducedMotion, inView]);

  const move = (distance: number) => {
    setHasInteracted(true);
    setStep((current) => current + distance);
  };

  const select = (index: number) => {
    const distance = index - active;
    const shortest = ((distance + works.length * 1.5) % works.length) - works.length / 2;
    move(shortest);
  };

  return (
    <section
      id="portfolio"
      ref={section}
      aria-labelledby="portfolio-heading"
      className={`${styles.section} font-vazir`}
      dir="rtl"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <header className={styles.heading}>
        <span aria-hidden="true" className={styles.rule} />
        <h2 id="portfolio-heading" className="font-siavash text-4xl sm:text-5xl font-bold text-white">نمونه‌کارها</h2>
        <span aria-hidden="true" className={styles.rule} />
      </header>
      <div
        className={styles.scene}
        role="region"
        aria-roledescription="اسلایدر سه‌بعدی"
        aria-label="نمونه‌کارهای نیم‌نگاه؛ با کلیدهای جهت‌نما ورق بزنید"
        tabIndex={0}
        onKeyDown={(event) => {
          if (viewerOpen) return;
          if ((event.target as HTMLElement).closest('video')) return;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? 1 : -1);
          }
        }}
        onPointerDown={(event) => {
          if (viewerOpen) return;
          if ((event.target as HTMLElement).closest('video') || !event.isPrimary || event.button !== 0) return;
          swiped.current = false;
          pointerStart.current = { x: event.clientX, y: event.clientY };
        }}
        onClickCapture={(event) => {
          if (swiped.current) {
            event.preventDefault();
            event.stopPropagation();
            swiped.current = false;
          }
        }}
        onPointerCancel={() => { pointerStart.current = null; }}
        onPointerUp={(event) => {
          if (viewerOpen) return;
          const start = pointerStart.current;
          pointerStart.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
            swiped.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
      >
        <div className={styles.anchor}>
          <div className={styles.ring} style={{ '--rotation': `${step * -360 / works.length}deg` } as CSSProperties}>
            {works.map((work, index) => (
              <div
                key={work.file}
                className={styles.panel}
                style={{ '--angle': `${index * 360 / works.length}deg` } as CSSProperties}
                data-active={active === index}
                role="group"
                aria-roledescription="اسلاید"
                aria-label={`${number(index + 1)} از ${number(works.length)}: ${work.alt}`}
              >
                <button
                  type="button"
                  className={styles.openViewer}
                  tabIndex={active === index ? 0 : -1}
                  aria-label={`نمایش تمام‌صفحه: ${work.alt}`}
                  onClick={(event) => {
                    if (viewerOpen) return;
                    const element = event.currentTarget.firstElementChild as HTMLDivElement;
                    const bounds = element.getBoundingClientRect();
                    select(index);
                    setPreview({ element, bounds });
                  }}
                >
                  <div
                    className={styles.sharedArtwork}
                  >
                  <SliderImage
                    src={assetUrl(work.video ? 'video-poster.jpg' : work.file)}
                    alt={work.alt}
                    sizes={viewerOpen && active === index ? '100vw' : '(max-width: 700px) 44vw, 240px'}
                  />
                  {work.video && viewerOpen && active === index && (
                    <video src={assetUrl(work.file)} controls autoPlay playsInline aria-label={work.alt} />
                  )}
                  </div>
                  {work.video && (
                    <span aria-hidden="true" className={`pointer-events-none absolute inset-0 flex items-center justify-center ${viewerOpen ? 'invisible' : ''}`}>
                      <span className="flex size-14 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-sm">
                        <Play size={24} fill="currentColor" className="translate-x-px" />
                      </span>
                    </span>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.controls} role="group" aria-label="کنترل نمونه‌کارها">
        <button type="button" aria-label="نمونه‌کار بعدی" onClick={() => move(1)}><ChevronRight size={20} /></button>
        <div className={styles.dots} dir="ltr">
          {works.map((work, index) => (
            <button key={work.file} type="button" aria-label={`نمایش نمونه‌کار ${number(index + 1)}`} aria-current={active === index ? 'true' : undefined} onClick={() => select(index)}><span /></button>
          ))}
        </div>
        <span className={styles.count} aria-live={hasInteracted || focused || hovered || reducedMotion ? 'polite' : 'off'} aria-atomic="true">{number(active + 1)} / {number(works.length)}</span>
        <button type="button" aria-label="نمونه‌کار قبلی" onClick={() => move(-1)}><ChevronLeft size={20} /></button>
      </div>
      <FullscreenArtwork artwork={preview?.element ?? null} sourceBounds={preview?.bounds} aspectRatio={9 / 16} onClose={() => setPreview(null)} />
    </section>
  );
}
