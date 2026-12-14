'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import FullscreenArtwork from '@/components/ui/FullscreenArtwork';
import SliderImage from '@/components/ui/SliderImage';
import type { Product } from '@/lib/product-utils';

const controlClass = 'grid size-11 place-items-center rounded-full text-blue-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-cyan-300 disabled:opacity-30 disabled:hover:bg-transparent';

function updateScrollLimits(track: HTMLDivElement, setLimits: (limits: { previous: boolean; next: boolean }) => void) {
  const offset = track.scrollLeft;
  setLimits({ previous: offset > 1, next: offset < track.scrollWidth - track.clientWidth - 1 });
}

export default function ProductShowcase({ banner, images, title }: {
  banner: Product['showcaseBanner'];
  images: Product['showcaseImages'];
  title: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [limits, setLimits] = useState({ previous: false, next: false });
  const [preview, setPreview] = useState<{ element: HTMLDivElement; bounds: DOMRect; index: number } | null>(null);
  const bannerImage = typeof banner === 'object' && banner?.url && banner.mimeType?.startsWith('image/') ? banner : null;
  const slides = (images ?? []).flatMap((image) =>
    typeof image === 'object' && image?.url && image.mimeType?.startsWith('image/')
      ? [{ ...image, url: image.url }]
      : [],
  );

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => updateScrollLimits(element, setLimits);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, [slides.length]);

  if (!bannerImage && !slides.length) return null;

  const move = (direction: 1 | -1) => {
    const element = track.current;
    if (!element || element.children.length < 2) return;
    const step = element.children[1].getBoundingClientRect().left - element.children[0].getBoundingClientRect().left;
    element.scrollBy({
      left: direction * step,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  return (
    <section aria-label={`پیش‌نمایش ${title}`} className="mt-10 space-y-6">
      {bannerImage?.url && (
        <div
          className="relative aspect-[6/1] w-full overflow-hidden rounded-2xl bg-white/5"
          style={{ aspectRatio: bannerImage.width && bannerImage.height ? bannerImage.width / bannerImage.height : undefined }}
        >
          <SliderImage key={bannerImage.url} src={bannerImage.url} alt={bannerImage.alt || title} sizes="(max-width: 1023px) 100vw, (max-width: 1344px) 66vw, 840px" />
        </div>
      )}
      {slides.length > 0 && <div
        ref={track}
        dir="ltr"
        tabIndex={0}
        role="group"
        aria-label="اسلایدر تصاویر محصول"
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scrollbar-none rounded-2xl focus-visible:outline-2 focus-visible:outline-cyan-300"
        onScroll={(event) => updateScrollLimits(event.currentTarget, setLimits)}
      >
        {slides.map((slide, index) => {
          const alt = slide.alt || `${title}، تصویر ${(index + 1).toLocaleString('fa-IR')}`;
          return (
            <button
              key={`${slide.id}-${index}`}
              type="button"
              aria-label={`نمایش تمام‌صفحه: ${alt}`}
              className="relative aspect-[4/5] w-[calc((100%-0.75rem)/2)] shrink-0 snap-start cursor-zoom-in overflow-hidden rounded-2xl bg-white/5 focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:-outline-offset-4 sm:w-[calc((100%-1.5rem)/3)] lg:w-[calc((100%-2.25rem)/4)]"
              onClick={(event) => {
                const element = event.currentTarget.firstElementChild as HTMLDivElement;
                setPreview({ element, bounds: element.getBoundingClientRect(), index });
              }}
            >
              <div className="relative size-full">
                <SliderImage src={slide.url} alt={alt} sizes={preview?.index === index ? '100vw' : '(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 210px'} />
              </div>
            </button>
          );
        })}
      </div>}
      {slides.length > 1 && (limits.previous || limits.next) && (
        <div dir="ltr" className="flex justify-center gap-2">
          <button type="button" aria-label="تصویر قبلی" disabled={!limits.previous} onClick={() => move(-1)} className={controlClass}><ChevronLeft size={20} /></button>
          <button type="button" aria-label="تصویر بعدی" disabled={!limits.next} onClick={() => move(1)} className={controlClass}><ChevronRight size={20} /></button>
        </div>
      )}
      <FullscreenArtwork artwork={preview?.element ?? null} sourceBounds={preview?.bounds} onClose={() => setPreview(null)} />
    </section>
  );
}
