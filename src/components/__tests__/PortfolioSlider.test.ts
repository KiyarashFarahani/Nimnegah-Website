import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PortfolioSlider from '../PortfolioSlider';

describe('portfolio 3D slider', () => {
  it('renders the five image slides in order, with a navigation dot for each', () => {
    const html = renderToStaticMarkup(createElement(PortfolioSlider));

    expect([...html.matchAll(/<img[^>]*alt="([^"]+)"/g)].map((match) => match[1])).toEqual([
      'طراحی پوستر مراسم شهادت حضرت ام‌البنین',
      'نمونه طراحی گرافیک نیم‌نگاه',
      'نمونه پوستر هنری نیم‌نگاه',
      'نمونه طراحی پوستر نیم‌نگاه',
      'نمونه اثر گرافیکی نیم‌نگاه',
    ]);
    expect(html.match(/aria-label="نمایش نمونه‌کار [^"]+"/g)).toHaveLength(5);
    expect(html).not.toContain('video-poster.jpg');
    expect(html).not.toContain('IMG_5522.MP4');
  });
});
