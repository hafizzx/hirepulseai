import { STEPS } from '../data/content';

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-surface-canvas py-20 lg:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-cobalt-700 mb-2">How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900" style={{ textWrap: 'balance' }}>
            Shortlist CVs in 3 Simple Steps
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Move from an overflowing applicant inbox to an interview-ready ranked shortlist without reading every resume manually.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between transition-colors duration-150 hover:border-cobalt-500/50"
            >
              <div>
                <span className="font-mono text-2xl font-semibold text-cobalt-700 tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-4 text-xl font-semibold text-navy-900 tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-slate-500">
                Step {Number(step.number)} of 3
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
