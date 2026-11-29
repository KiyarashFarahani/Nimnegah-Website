import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import CourseImageSlider from '../CourseImageSlider';

describe('optional course image sliders', () => {
  it('renders no markup for empty, missing, or unusable images', () => {
    for (const slider of [undefined, { title: 'Hidden', images: [] }, { images: [1, { url: null }, { url: '/file.pdf', mimeType: 'application/pdf' }] }]) {
      expect(renderToStaticMarkup(createElement(CourseImageSlider, { slider, label: 'Gallery' }))).toBe('');
    }
  });

  it('renders one image without navigation and preserves its alt text', () => {
    const html = renderToStaticMarkup(createElement(CourseImageSlider, {
      label: 'Gallery', slider: { images: [{ url: '/one.jpg', alt: 'First artwork' }] },
    }));
    expect(html).toContain('alt="First artwork"');
    expect(html).toContain('aspect-square');
    expect(html).not.toContain('aria-label="تصویر بعدی"');
    expect(html).toContain('aria-label="نمایش تمام‌صفحه: First artwork"');
  });

  it('keeps image order and supplies navigation for multiple images', () => {
    const html = renderToStaticMarkup(createElement(CourseImageSlider, {
      label: 'Gallery', slider: { title: 'Course artwork', images: [{ url: '/two.jpg', alt: 'Second' }, { url: '/one.jpg', alt: 'First' }] },
    }));
    expect(html).toContain('Course artwork');
    expect(html.indexOf('alt="Second"')).toBeLessThan(html.indexOf('alt="First"'));
    expect(html).toContain('aria-label="تصویر بعدی"');
    expect(html).toContain('aria-label="تصویر قبلی"');
    expect(html).toContain('scrollbar-none');
    expect(html).toContain('aria-label="انتخاب تصویر"');
    expect(html).toContain('aria-current="true"');
  });
});
