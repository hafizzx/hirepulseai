import { IMPACT_METRICS } from '../data/content';

export function ImpactSection() {
  return (
    <section className="bg-navy-900 text-white py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-300 mb-2">Measurable Impact</p>
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Efficiency Supercharged
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              With CV Shortlister, you skip screening hundreds of CVs and go straight to hiring qualified candidates.
            </p>
          </div>
          <p className="text-xs text-slate-400 lg:text-right max-w-xs">
            Measured across high-volume technical, BPO, corporate HR, and agency hiring pipelines.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {IMPACT_METRICS.map((item) => (
            <div
              key={item.number}
              className="bg-navy-800/80 border border-slate-700/70 rounded-xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-mono text-4xl sm:text-5xl font-semibold text-white tabular-nums">
                    {item.value}
                  </span>
                  <span className="font-mono text-sm text-blue-300 tabular-nums">
                    {item.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
