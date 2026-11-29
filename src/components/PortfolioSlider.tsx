'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { animate, useInView } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import styles from './PortfolioSlider.module.css';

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
  const [viewerOpen, setViewerOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const section = useRef<HTMLElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const artworks = useRef<(HTMLDivElement | null)[]>([]);
  const viewerStage = useRef<HTMLDivElement>(null);
  const sourceBounds = useRef<DOMRect | null>(null);
  const transition = useRef<{ stop: () => void } | null>(null);
  const closing = useRef(false);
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

  useLayoutEffect(() => {
    if (!viewerOpen) return;
    const dialog = viewer.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog?.showModal();
    if (!reducedMotion) {
      animate(dialog!, { backgroundColor: ['rgba(6, 13, 31, 0)', 'rgba(6, 13, 31, 0.96)'] }, { duration: 0.5 });
    }
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [viewerOpen, reducedMotion]);

  useLayoutEffect(() => {
    if (!viewerOpen) return;
    const media = artworks.current[active];
    const stage = viewerStage.current;
    if (!media || !stage) return;
    const originalParent = media.parentElement!;
    const source = sourceBounds.current ?? media.getBoundingClientRect();
    sourceBounds.current = null;
    // Move the original DOM node, preserving the loaded image and its identity.
    // Restore it before React removes or updates its original parent.
    stage.appendChild(media);
    const destination = media.getBoundingClientRect();
    if (!reducedMotion) {
      transition.current = animate(media, {
        x: [source.x - destination.x, 0],
        y: [source.y - destination.y, 0],
        scaleX: [source.width / destination.width, 1],
        scaleY: [source.height / destination.height, 1],
        borderRadius: ['20px', '0px'],
      }, { duration: 0.55, ease: [0.22, 1, 0.36, 1] });
    }
    return () => {
      transition.current?.stop();
      originalParent.prepend(media);
      media.style.transform = '';
      media.style.borderRadius = '';
    };
  }, [viewerOpen, active, reducedMotion]);

  const closeViewer = async () => {
    if (closing.current) return;
    closing.current = true;
    transition.current?.stop();
    if (viewer.current && !reducedMotion) {
      animate(viewer.current, { backgroundColor: 'rgba(6, 13, 31, 0)' }, { duration: 0.35 });
    }
    const media = artworks.current[active];
    const target = section.current?.querySelector('[data-active="true"] button');
    if (media && target && !reducedMotion) {
      const destination = target.getBoundingClientRect();
      const parent = media.offsetParent!.getBoundingClientRect();
      const source = {
        x: parent.x + media.offsetLeft,
        y: parent.y + media.offsetTop,
        width: media.offsetWidth,
        height: media.offsetHeight,
      };
      const animation = animate(media, {
        x: destination.x - source.x,
        y: destination.y - source.y,
        scaleX: destination.width / source.width,
        scaleY: destination.height / source.height,
        borderRadius: '24px',
      }, { duration: 0.3, ease: [0.4, 0, 0.2, 1] });
      transition.current = animation;
      await animation;
    }
    setViewerOpen(false);
    closing.current = false;
  };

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
                    sourceBounds.current = event.currentTarget.getBoundingClientRect();
                    select(index);
                    setViewerOpen(true);
                  }}
                >
                  <div
                    ref={(element) => { artworks.current[index] = element; }}
                    className={styles.sharedArtwork}
                  >
                  <Image
                    src={assetUrl(work.video ? 'video-poster.jpg' : work.file)}
                    alt={work.alt}
                    fill
                    sizes={viewerOpen && active === index ? '100vw' : '(max-width: 700px) 44vw, 240px'}
                    draggable={false}
                  />
                  {work.video && viewerOpen && active === index && (
                    <video src={assetUrl(work.file)} controls autoPlay playsInline aria-label={work.alt} />
                  )}
                  </div>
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
      <dialog
        ref={viewer}
        className={styles.viewer}
        aria-label="نمایش تمام‌صفحه نمونه‌کار"
        onClose={() => setViewerOpen(false)}
        onCancel={(event) => {
          event.preventDefault();
          void closeViewer();
        }}
      >
        <div ref={viewerStage} className={styles.viewerMedia} />
        {viewerOpen && (
          <>
            <button type="button" className={styles.closeViewer} aria-label="بستن نمایش تمام‌صفحه" onClick={() => void closeViewer()}><X size={26} /></button>
          </>
        )}
      </dialog>
    </section>
  );
}
