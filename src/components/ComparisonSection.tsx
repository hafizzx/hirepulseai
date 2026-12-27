import { COMPARISON_ROWS } from '../data/content';

export function ComparisonSection() {
  return (
    <section className="bg-white py-20 lg:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-cobalt-700 mb-2">Direct Comparison</p>
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
            style={{ textWrap: 'balance' }}
          >
            CV Shortlister VS Human Recruiter
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            See how our system transforms the hiring pipeline by drastically reducing time and costs while maintaining perfect consistency.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto table-scroll border border-slate-200 rounded-xl">
          <table className="w-full min-w-[560px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-surface-canvas">
                <th className="py-5 px-6 text-sm font-semibold text-navy-900 w-1/3">Metric</th>
                <th className="py-5 px-6 text-sm font-semibold text-white bg-navy-900 w-1/3">
                  <div className="flex items-center justify-between gap-2">
                    <span>CV Shortlister</span>
                    <span className="text-xs font-medium text-emerald-300">Recommended</span>
                  </div>
                </th>
                <th className="py-5 px-6 text-sm font-semibold text-slate-700 w-1/3">Human Recruiter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm sm:text-base">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.metric} className="bg-white">
                  <td className="py-5 px-6 font-medium text-navy-900">{row.metric}</td>
                  <td className="py-5 px-6 font-mono font-semibold text-cobalt-700 bg-cobalt-50/60 tabular-nums">
                    {row.shortlister}
                  </td>
                  <td className="py-5 px-6 font-mono text-slate-600 tabular-nums">{row.human}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Based on average industry standards for high-volume recruitment.
        </p>
      </div>
    </section>
  );
}
