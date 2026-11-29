export function CatalogSkeleton({ kind }: { kind: 'courses' | 'products' }) {
  const courses = kind === 'courses';
  return (
    <div role="status" aria-busy="true" aria-label={courses ? 'در حال بارگذاری دوره‌ها' : 'در حال بارگذاری محصولات'} className="min-h-screen bg-blue-950">
      <div aria-hidden="true" className="pt-20 pb-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 animate-pulse">
            <div className="h-9 sm:h-10 lg:h-12 w-64 max-w-full bg-white/10 rounded-lg mx-auto mb-4" />
            <div className="h-1 w-16 bg-white/10 rounded-full mx-auto mb-4" />
            <div className="h-6 w-96 max-w-full bg-white/10 rounded mx-auto" />
          </div>
          <div className="max-w-2xl mx-auto mb-6 h-14 bg-white/5 border border-white/10 rounded-2xl animate-pulse" />
          {courses && <div className="h-10 w-28 mx-auto mb-4 rounded-full bg-white/5 animate-pulse lg:hidden" />}
          <div className={`${courses ? 'hidden lg:flex' : 'flex'} flex-wrap justify-center gap-2 mb-6 animate-pulse`}>
            {[1, 2, 3].map((i) => <div key={i} className="h-9 w-20 rounded-full bg-white/5 border border-white/10" />)}
          </div>
          <div className="flex justify-center gap-6 mb-6 animate-pulse">
            <div className="h-5 w-20 bg-white/5 rounded" />
            {courses && <div className="h-5 w-28 bg-white/5 rounded" />}
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden animate-pulse">
              <div className="h-48 sm:h-52 bg-white/5" />
              <div className="p-6 space-y-4">
                <div className="h-6 w-3/4 bg-white/10 rounded" />
                <div className="h-4 w-full bg-white/10 rounded" />
                <div className="h-4 w-5/6 bg-white/10 rounded" />
                <div className="h-4 w-24 bg-white/10 rounded" />
                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <div className="h-6 w-24 bg-white/10 rounded" />
                  <div className="h-9 w-20 bg-white/10 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DetailPageSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="min-h-screen bg-blue-950">
      <div aria-hidden="true" className="relative h-64 sm:h-80 lg:h-96 bg-white/5 animate-pulse">
        <div className="absolute bottom-8 inset-x-0 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="h-6 w-24 bg-white/10 rounded-full mb-3" />
            <div className="h-10 sm:h-12 w-2/3 max-w-lg bg-white/10 rounded" />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="order-2 lg:order-1 lg:col-span-2 animate-pulse">
            <div className="h-7 w-32 bg-white/10 rounded mb-4" />
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
              <div className="h-4 w-full bg-white/10 rounded" />
              <div className="h-4 w-full bg-white/10 rounded" />
              <div className="h-4 w-2/3 bg-white/10 rounded" />
            </div>
            <div className="h-7 w-32 bg-white/10 rounded mt-10 mb-4" />
            <div className="bg-white/5 border border-white/10 rounded-2xl divide-y divide-white/5">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-16 px-5 flex items-center"><div className="h-4 w-2/3 bg-white/10 rounded" /></div>)}
            </div>
          </div>
          <div className="order-1 lg:order-2 animate-pulse">
            <div className="hidden lg:block h-7 mb-4" />
            <div className="bg-white/[0.08] border border-white/10 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-white/5 space-y-5">
                <div className="h-9 w-36 max-w-full bg-white/10 rounded" />
                <div className="h-12 w-full bg-white/10 rounded-xl" />
              </div>
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((i) => <div key={i} className="flex items-center gap-3"><div className="size-9 bg-white/10 rounded-lg" /><div className="h-4 w-24 bg-white/10 rounded" /></div>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
