import { useState } from 'react';
import { TESTIMONIALS } from '../data/content';

export function TestimonialsSection() {
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  return (
    <section id="reviews" className="bg-surface-canvas py-20 lg:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-cobalt-700 mb-2">Customer Stories</p>
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
            style={{ textWrap: 'balance' }}
          >
            What Our Users Say
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Discover how our AI recruitment platform is transforming the hiring landscape for top teams worldwide.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {TESTIMONIALS.map((item) => {
            const hasFailed = Boolean(failedAvatars[item.name]);
            return (
              <figure
                key={item.name}
                className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between"
              >
                <blockquote className="text-base text-slate-700 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-7 pt-5 border-t border-slate-100 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-navy-900 text-white flex items-center justify-center font-semibold text-sm shrink-0">
                    {!hasFailed ? (
                      <img
                        src={item.avatar}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedAvatars((prev) => ({ ...prev, [item.name]: true }))
                        }
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span>{item.initials}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {item.role} <span aria-hidden="true">·</span> {item.language}
                    </p>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
