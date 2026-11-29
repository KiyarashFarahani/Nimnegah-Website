'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import FullscreenArtwork from '@/components/ui/FullscreenArtwork';

export type CourseSliderData = {
  title?: string | null;
  images?: (number | string | { id?: string | number; url?: string | null; alt?: string | null; mimeType?: string | null })[] | null;
};

export default function CourseImageSlider({ slider, label }: { slider?: CourseSliderData | null; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<{ element: HTMLDivElement; bounds: DOMRect; index: number } | null>(null);
  const images = (slider?.images ?? []).flatMap((image) =>
    typeof image === 'object' && image !== null && image.url && (!image.mimeType || image.mimeType.startsWith('image/'))
      ? [{ ...image, url: image.url }]
      : [],
  );

  if (images.length === 0) return null;

  const goTo = (index: number) => {
    const element = track.current;
    if (!element) return;
    const next = (index + images.length) % images.length;
    element.scrollTo({
      left: next * element.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  return (
    <section className="mt-10 min-w-0 flex-1" aria-label={slider?.title?.trim() || label} aria-roledescription="اسلایدر تصاویر">
      {slider?.title?.trim() && <h2 className="mb-4 text-xl font-siavash font-bold text-white">{slider.title}</h2>}
      <div className="mx-auto max-w-xl">
        <div
          ref={track}
          dir="ltr"
          tabIndex={0}
          className="flex overflow-x-auto scrollbar-none snap-x snap-mandatory rounded-2xl focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:-outline-offset-4"
          onScroll={(event) => {
            const element = event.currentTarget;
            setActive(Math.min(images.length - 1, Math.max(0, Math.round(element.scrollLeft / element.clientWidth))));
          }}
          onKeyDown={(event) => {
            if (preview) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              goTo(active + (event.key === 'ArrowRight' ? 1 : -1));
            }
          }}
        >
          {images.map((image, index) => (
            <div key={`${image.id ?? image.url}-${index}`} className="relative aspect-square w-full shrink-0 snap-center" role="group" aria-roledescription="اسلاید" aria-label={`${(index + 1).toLocaleString('fa-IR')} از ${images.length.toLocaleString('fa-IR')}`}>
              <button
                type="button"
                aria-label={`نمایش تمام‌صفحه: ${image.alt || slider?.title?.trim() || label}`}
                className="relative block size-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:-outline-offset-4"
                onClick={(event) => {
                  if (preview) return;
                  const element = event.currentTarget.firstElementChild as HTMLDivElement;
                  setPreview({ element, bounds: element.getBoundingClientRect(), index });
                }}
              >
                <div className="relative size-full">
                  <Image src={image.url} alt={image.alt || `${slider?.title?.trim() || label}، تصویر ${(index + 1).toLocaleString('fa-IR')}`} fill sizes={preview?.index === index ? '100vw' : '(max-width: 640px) calc(100vw - 32px), 576px'} className="object-contain" draggable={false} />
                </div>
              </button>
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="flex items-center justify-center gap-2 pt-1" dir="ltr">
            <button type="button" aria-label="تصویر قبلی" onClick={() => goTo(active - 1)} className="grid size-11 shrink-0 place-items-center rounded-full text-blue-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-cyan-300"><ChevronLeft size={20} /></button>
            <div className="flex flex-wrap items-center justify-center" aria-label="انتخاب تصویر">
            {images.map((image, index) => (
              <button key={`${image.id ?? image.url}-${index}`} type="button" aria-label={`نمایش تصویر ${(index + 1).toLocaleString('fa-IR')}`} aria-current={index === active ? 'true' : undefined} onClick={() => goTo(index)} className="grid h-11 w-6 max-[700px]:w-[22px] place-items-center rounded focus-visible:outline-2 focus-visible:outline-cyan-300"><span className={`h-[7px] rounded-[9px] transition-[width,background-color] duration-[180ms] motion-reduce:transition-none ${index === active ? 'w-[22px] bg-[#38bdf8]' : 'w-[7px] bg-white/25'}`} /></button>
            ))}
            </div>
            <button type="button" aria-label="تصویر بعدی" onClick={() => goTo(active + 1)} className="grid size-11 shrink-0 place-items-center rounded-full text-blue-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-cyan-300"><ChevronRight size={20} /></button>
          </div>
        )}
      </div>
      <FullscreenArtwork artwork={preview?.element ?? null} sourceBounds={preview?.bounds} onClose={() => setPreview(null)} />
    </section>
  );
}
