import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CatalogSkeleton, DetailPageSkeleton } from '../PageSkeletons';
import DashboardContentLoading from '@/components/dashboard/LoadingSkeletons';

const route = vi.hoisted(() => ({ pathname: '/dashboard' }));
vi.mock('next/navigation', () => ({ usePathname: () => route.pathname }));

describe('page loading states', () => {
  it.each(['courses', 'products'] as const)('labels the %s catalog as busy and bounds wide placeholders', (kind) => {
    const html = renderToStaticMarkup(createElement(CatalogSkeleton, { kind }));
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('w-96 max-w-full');
    expect(html).not.toContain('<button');
  });

  it('puts the purchase skeleton before the description on mobile', () => {
    const html = renderToStaticMarkup(createElement(DetailPageSkeleton, { label: 'Loading course' }));
    expect(html).toContain('aria-label="Loading course"');
    expect(html).toContain('order-1 lg:order-2');
    expect(html).toContain('order-2 lg:order-1');
  });

  it.each([
    ['/dashboard', 'در حال بارگذاری داشبورد'],
    ['/dashboard/profile', 'در حال بارگذاری پروفایل'],
    ['/dashboard/learn/test', 'در حال بارگذاری درس'],
    ['/dashboard/products/test', 'در حال بارگذاری فایل‌های محصول'],
  ])('shows the matching skeleton on %s', (pathname, label) => {
    route.pathname = pathname;
    const html = renderToStaticMarkup(createElement(DashboardContentLoading));
    expect(html).toContain(`aria-label="${label}"`);
    expect(html).toContain('aria-busy="true"');
  });
});
