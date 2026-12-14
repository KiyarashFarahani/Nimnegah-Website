'use client';

import { useLayoutEffect, useRef } from 'react';
import { animate } from 'framer-motion';
import { X } from 'lucide-react';
import styles from './FullscreenArtwork.module.css';

type Props = {
  artwork: HTMLDivElement | null;
  sourceBounds?: DOMRect;
  aspectRatio?: number;
  onClose: () => void;
};

function frameWithinStage(bounds: DOMRect, stageBounds: DOMRect) {
  return {
    left: bounds.left - stageBounds.left,
    top: bounds.top - stageBounds.top,
    width: bounds.width,
    height: bounds.height,
  };
}

function positionArtwork(artwork: HTMLDivElement, frame: ReturnType<typeof frameWithinStage>) {
  artwork.style.position = 'absolute';
  artwork.style.left = `${frame.left}px`;
  artwork.style.top = `${frame.top}px`;
  artwork.style.width = `${frame.width}px`;
  artwork.style.height = `${frame.height}px`;
}

export default function FullscreenArtwork({ artwork, sourceBounds, aspectRatio = 1, onClose }: Props) {
  const viewer = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const originalParent = useRef<HTMLElement | null>(null);
  const transition = useRef<{ stop: () => void } | null>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const dialog = viewer.current;
    const destinationStage = stage.current;
    if (!artwork || !dialog || !destinationStage) return;
    const parent = artwork.parentElement!;
    const nextSibling = artwork.nextSibling;
    const source = sourceBounds ?? artwork.getBoundingClientRect();
    const previousStyle = artwork.getAttribute('style');
    const previousOverflow = document.body.style.overflow;
    originalParent.current = parent;
    document.body.style.overflow = 'hidden';
    dialog.style.backgroundColor = 'rgba(6, 13, 31, 0.96)';
    dialog.showModal();
    // Move the loaded element itself; restore its original React-owned parent on close.
    destinationStage.appendChild(artwork);
    artwork.classList.add(styles.artwork);
    const restoreStyle = () => {
      if (previousStyle === null) artwork.removeAttribute('style');
      else artwork.setAttribute('style', previousStyle);
    };
    const setFullscreenStyle = () => {
      restoreStyle();
      artwork.style.setProperty('--artwork-ratio', String(aspectRatio));
    };
    setFullscreenStyle();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const stageBounds = destinationStage.getBoundingClientRect();
      const destination = frameWithinStage(artwork.getBoundingClientRect(), stageBounds);
      // Resize the frame so object-fit can preserve the artwork's aspect ratio at every size.
      positionArtwork(artwork, frameWithinStage(source, stageBounds));
      animate(dialog, { backgroundColor: ['rgba(6, 13, 31, 0)', 'rgba(6, 13, 31, 0.96)'] }, { duration: 0.5 });
      transition.current = animate(artwork, {
        ...destination,
        borderRadius: ['20px', '0px'],
      }, { duration: 0.55, ease: [0.22, 1, 0.36, 1], onComplete: setFullscreenStyle });
    }
    return () => {
      transition.current?.stop();
      parent.insertBefore(artwork, nextSibling);
      artwork.classList.remove(styles.artwork);
      restoreStyle();
      document.body.style.overflow = previousOverflow;
      dialog.close();
      originalParent.current = null;
    };
  }, [artwork, sourceBounds, aspectRatio]);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    transition.current?.stop();
    const target = originalParent.current;
    if (artwork && target && stage.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const stageBounds = stage.current.getBoundingClientRect();
      const destination = frameWithinStage(target.getBoundingClientRect(), stageBounds);
      positionArtwork(artwork, frameWithinStage(artwork.getBoundingClientRect(), stageBounds));
      animate(viewer.current!, { backgroundColor: 'rgba(6, 13, 31, 0)' }, { duration: 0.35 });
      const animation = animate(artwork, {
        ...destination,
        borderRadius: '20px',
      }, { duration: 0.35, ease: [0.4, 0, 0.2, 1] });
      transition.current = animation;
      await animation;
    }
    onClose();
    closing.current = false;
  };

  return (
    <dialog ref={viewer} className={styles.viewer} aria-label="نمایش تمام‌صفحه تصویر" onCancel={(event) => { event.preventDefault(); void close(); }}>
      <div ref={stage} className={styles.stage} />
      <button type="button" className={styles.close} aria-label="بستن نمایش تمام‌صفحه" onClick={() => void close()}><X size={26} /></button>
    </dialog>
  );
}
