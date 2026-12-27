import { AUDIENCE_SEGMENTS } from '../data/content';

export function AudienceSection() {
  return (
    <section className="bg-surface-canvas py-20 lg:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-cobalt-700 mb-2">Built For Hiring Teams</p>
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
            style={{ textWrap: 'balance' }}
          >
            CV Shortlister. Saves Everyone&rsquo;s Time &amp; Money.
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            From global enterprises to solo recruiters — automate the first 80% of the hiring process and focus on the candidates that matter.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AUDIENCE_SEGMENTS.map((segment) => (
            <div
              key={segment.title}
              className={`bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between transition-colors duration-150 hover:border-cobalt-500/50 ${segment.span}`}
            >
              <div>
                <h3 className="text-xl font-semibold text-navy-900 tracking-tight">
                  {segment.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                  {segment.description}
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-cobalt-700">
                {segment.outcome}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
