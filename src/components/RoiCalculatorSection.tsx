import { useMemo, useState } from 'react';
import { CURRENCY_CONFIG } from '../data/content';
import { CurrencyCode } from '../types';

const CV_TICKS = [0, 2000, 4000, 6000, 8000, 10000];
const SALARY_TICKS = [75000, 100000, 125000, 150000, 175000];

export function RoiCalculatorSection() {
  const [cvCount, setCvCount] = useState<number>(2000);
  const [monthlySalaryPkr, setMonthlySalaryPkr] = useState<number>(100000);
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');

  const config = CURRENCY_CONFIG[currency];

  const metrics = useMemo(() => {
    const aiHours = cvCount * (30 / 3600);
    const humanHours = cvCount * (15 / 60);
    const aiCostPkr = cvCount * 10;
    const humanCostPkr = (humanHours / 176) * monthlySalaryPkr;
    const savingsPkr = Math.max(0, humanCostPkr - aiCostPkr);
    const hoursSaved = Math.max(0, humanHours - aiHours);
    const daysFastTracked = hoursSaved / 8;
    const costRatio = humanCostPkr > 0 ? Math.min(100, (aiCostPkr / humanCostPkr) * 100) : 0;
    const timeRatio = humanHours > 0 ? Math.min(100, (aiHours / humanHours) * 100) : 0;

    return {
      aiHours,
      humanHours,
      aiCostPkr,
      humanCostPkr,
      savingsPkr,
      hoursSaved,
      daysFastTracked,
      costRatio,
      timeRatio,
    };
  }, [cvCount, monthlySalaryPkr]);

  const formatMoney = (pkrAmount: number): string => {
    const converted = pkrAmount * config.rate;
    const rounded = currency === 'PKR' ? Math.round(converted) : Math.round(converted);
    return `${config.symbol}${rounded.toLocaleString('en-US')}`;
  };

  const formatHours = (hours: number): string => {
    if (hours === 0) return '0 Hours';
    if (hours < 100) return `${Number(hours.toFixed(1))} Hours`;
    return `${Math.round(hours).toLocaleString('en-US')} Hours`;
  };

  return (
    <section id="roi-calculator" className="bg-surface-canvas py-20 lg:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-cobalt-700 mb-2">ROI Estimator</p>
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
              style={{ textWrap: 'balance' }}
            >
              How Much Time &amp; Money Are You Wasting?
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Adjust the sliders to see how much money and time our system can save for you.
            </p>
          </div>

          {/* Currency Switcher */}
          <div className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg self-start lg:self-auto">
            {(['PKR', 'USD', 'AED'] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  currency === code
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Sliders Column */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-9">
              {/* CVs Screened Slider */}
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <label htmlFor="slider-cvs" className="text-sm font-semibold text-navy-900">
                    CVs Screened
                  </label>
                  <span className="font-mono text-2xl font-semibold text-cobalt-700 tabular-nums">
                    {cvCount.toLocaleString('en-US')}
                  </span>
                </div>
                <input
                  id="slider-cvs"
                  type="range"
                  min={0}
                  max={10000}
                  step={100}
                  value={cvCount}
                  onChange={(e) => setCvCount(Number(e.target.value))}
                  className="roi-slider"
                />
                <div className="mt-2.5 flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                  {CV_TICKS.map((tick) => (
                    <span key={tick}>{tick.toLocaleString('en-US')}</span>
                  ))}
                </div>
              </div>

              {/* Recruiter Salary Slider */}
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <div>
                    <label htmlFor="slider-salary" className="block text-sm font-semibold text-navy-900">
                      Recruiter Salary
                    </label>
                    <span className="text-xs text-slate-500">Per Month</span>
                  </div>
                  <span className="font-mono text-2xl font-semibold text-cobalt-700 tabular-nums">
                    {formatMoney(monthlySalaryPkr)}
                  </span>
                </div>
                <input
                  id="slider-salary"
                  type="range"
                  min={75000}
                  max={175000}
                  step={5000}
                  value={monthlySalaryPkr}
                  onChange={(e) => setMonthlySalaryPkr(Number(e.target.value))}
                  className="roi-slider"
                />
                <div className="mt-2.5 flex justify-between text-[11px] font-mono text-slate-500 tabular-nums gap-1">
                  {SALARY_TICKS.map((tick) => (
                    <span key={tick} className="whitespace-nowrap">
                      {currency === 'PKR' ? `${tick / 1000}k` : formatMoney(tick)}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-9 pt-6 border-t border-slate-200">
              <p className="text-sm text-slate-600 leading-relaxed">
                Our system processes high-volume roles 95% faster than manual screening by humans while maintaining up to 98% accuracy.
              </p>
              {/* Proportional visual bars */}
              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-600">Screening Time Ratio</span>
                    <span className="font-mono text-navy-900 tabular-nums">
                      {formatHours(metrics.aiHours)} vs. {formatHours(metrics.humanHours)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cobalt-700 rounded-full transition-all duration-150"
                      style={{ width: `${Math.max(cvCount > 0 ? 3 : 0, metrics.timeRatio)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-600">Screening Cost Ratio</span>
                    <span className="font-mono text-navy-900 tabular-nums">
                      {formatMoney(metrics.aiCostPkr)} vs. {formatMoney(metrics.humanCostPkr)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all duration-150"
                      style={{ width: `${Math.max(cvCount > 0 ? 3 : 0, metrics.costRatio)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results Card */}
          <div className="lg:col-span-6 bg-navy-900 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">CV Screening Analysis Results</h3>

              <div className="mt-6 overflow-x-auto table-scroll">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 text-xs font-medium text-slate-300">
                      <th className="py-3 pr-4">Metric</th>
                      <th className="py-3 px-4 text-blue-300">CV Shortlister</th>
                      <th className="py-3 pl-4 text-right">Human</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    <tr>
                      <td className="py-4 pr-4 text-slate-300">Time Spent</td>
                      <td className="py-4 px-4 font-mono font-semibold text-white tabular-nums whitespace-nowrap">
                        {formatHours(metrics.aiHours)}
                      </td>
                      <td className="py-4 pl-4 font-mono text-slate-300 text-right tabular-nums whitespace-nowrap">
                        {formatHours(metrics.humanHours)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 pr-4 text-slate-300">Cost</td>
                      <td className="py-4 px-4 font-mono font-semibold text-white tabular-nums whitespace-nowrap">
                        {formatMoney(metrics.aiCostPkr)}
                      </td>
                      <td className="py-4 pl-4 font-mono text-slate-300 text-right tabular-nums whitespace-nowrap">
                        {formatMoney(metrics.humanCostPkr)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 pt-7 border-t border-slate-700/80">
              <p className="text-xs font-medium text-blue-200">Total Estimated Savings</p>
              <p className="mt-1.5 font-mono text-4xl sm:text-5xl font-semibold text-emerald-400 tabular-nums tracking-tight">
                {formatMoney(metrics.savingsPkr)}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 pt-5 border-t border-slate-800">
                <div>
                  <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                    {Math.round(metrics.hoursSaved).toLocaleString('en-US')} Hours
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">saved in manual screening</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                    {Math.round(metrics.daysFastTracked).toLocaleString('en-US')} Days
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Fast Tracked (8h workdays)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
