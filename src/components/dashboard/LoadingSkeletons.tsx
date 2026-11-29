'use client';

import { usePathname } from 'next/navigation';

export function DashboardOverviewSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="در حال بارگذاری داشبورد" className="space-y-10 sm:space-y-12">
      {[1, 2].map((section) => (
        <div key={section} aria-hidden="true">
          <div className="mb-6 sm:mb-8 animate-pulse space-y-2">
            <div className="h-8 w-48 max-w-full bg-white/10 rounded" />
            <div className="h-5 w-64 max-w-full bg-white/5 rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden animate-pulse">
                <div className="h-36 sm:h-44 bg-white/10" />
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="h-3 w-20 bg-white/10 rounded" />
                  <div className="h-6 w-3/4 bg-white/10 rounded" />
                  <div className="h-4 w-full bg-white/10 rounded" />
                  <div className="h-4 w-2/3 bg-white/10 rounded" />
                  {section === 1 && <div className="h-1.5 bg-white/10 rounded-full" />}
                  <div className="flex justify-between pt-3 border-t border-white/5"><div className="h-4 w-16 bg-white/10 rounded" /><div className="h-4 w-20 bg-white/10 rounded" /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function LessonSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="در حال بارگذاری درس">
      <div aria-hidden="true" className="h-5 w-32 bg-white/10 rounded mb-3 sm:mb-4 animate-pulse" />
      <div aria-hidden="true" className="flex flex-col xl:flex-row items-start gap-4 sm:gap-6 animate-pulse">
        <div className="w-full flex-1 min-w-0">
          <div className="aspect-video rounded-2xl bg-white/5 border border-white/10" />
          <div className="mt-4 sm:mt-6 h-7 w-2/3 bg-white/10 rounded" />
          <div className="mt-3 h-4 w-full bg-white/5 rounded" />
        </div>
        <div className="w-full xl:w-80 shrink-0 rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          <div className="p-5 border-b border-white/5"><div className="h-5 w-3/4 bg-white/10 rounded" /></div>
          {[1, 2, 3, 4].map((i) => <div key={i} className="px-5 py-4 border-b border-white/5 last:border-0"><div className="h-4 w-3/4 bg-white/10 rounded" /><div className="h-3 w-12 mt-2 bg-white/5 rounded" /></div>)}
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="در حال بارگذاری پروفایل" className="max-w-lg">
      <div aria-hidden="true" className="mb-8 animate-pulse space-y-2"><div className="h-8 w-32 bg-white/10 rounded" /><div className="h-5 w-64 max-w-full bg-white/5 rounded" /></div>
      <div aria-hidden="true" className="p-6 sm:p-8 rounded-2xl bg-white/[0.06] border border-white/10 animate-pulse space-y-6">
        {[1, 2].map((i) => <div key={i}><div className="h-5 w-24 mb-2 bg-white/10 rounded" /><div className="h-12 bg-white/5 rounded-xl" /></div>)}
        <div className="h-12 bg-white/10 rounded-xl" />
      </div>
    </div>
  );
}

export function ProductFilesSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="در حال بارگذاری فایل‌های محصول" className="space-y-4 sm:space-y-6">
      <div aria-hidden="true" className="h-5 w-48 max-w-full bg-white/10 rounded animate-pulse" />
      <div aria-hidden="true" className="rounded-2xl bg-white/[0.06] border border-white/10 overflow-hidden animate-pulse">
        <div className="relative h-36 sm:h-44 bg-white/5"><div className="absolute inset-x-5 bottom-5 space-y-2"><div className="h-8 w-2/3 bg-white/10 rounded" /><div className="h-4 w-full bg-white/5 rounded" /></div></div>
        <div className="px-5 py-3 border-t border-white/5"><div className="h-4 w-40 max-w-full bg-white/5 rounded" /></div>
        <div className="p-5 border-t border-white/5"><div className="h-6 w-48 max-w-full bg-white/10 rounded" /></div>
        {[1, 2, 3].map((i) => <div key={i} className="p-5 border-t border-white/5 flex items-center justify-between gap-4"><div className="h-5 w-2/3 bg-white/10 rounded" /><div className="h-9 w-20 shrink-0 bg-white/10 rounded-xl" /></div>)}
      </div>
    </div>
  );
}

export default function DashboardContentLoading() {
  const pathname = usePathname();
  if (pathname.startsWith('/dashboard/learn/')) return <LessonSkeleton />;
  if (pathname.startsWith('/dashboard/products/')) return <ProductFilesSkeleton />;
  if (pathname === '/dashboard/profile') return <ProfileSkeleton />;
  return <DashboardOverviewSkeleton />;
}
