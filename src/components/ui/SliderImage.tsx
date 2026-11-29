'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageIcon, ImageOff } from 'lucide-react';

export default function SliderImage({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  return (
    <div className="relative size-full" aria-busy={state === 'loading'}>
      {state === 'loading' && (
        <div aria-hidden="true" className="absolute inset-0 flex animate-pulse items-center justify-center bg-blue-950/60 text-blue-200/25 motion-reduce:animate-none">
          <ImageIcon size={36} strokeWidth={1.25} />
        </div>
      )}
      {state === 'error' && (
        <div role="img" aria-label={`تصویر بارگذاری نشد: ${alt}`} className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-blue-950/60 px-4 text-center text-blue-200/60">
          <ImageOff size={28} strokeWidth={1.5} aria-hidden="true" />
          <span className="font-vazir text-xs">تصویر بارگذاری نشد</span>
        </div>
      )}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        draggable={false}
        className={`object-contain transition-opacity duration-300 motion-reduce:transition-none ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setState('ready')}
        onError={() => setState('error')}
      />
    </div>
  );
}
