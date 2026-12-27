import { useState } from 'react';
import { Briefcase, Building2, Check, Layers, Rocket } from 'lucide-react';
import { PRICING_PLANS } from '../data/content';
import { PricingPlan } from '../types';

interface PricingSectionProps {
  onSelectPlan: (plan: PricingPlan, annual: boolean) => void;
}

const PLAN_ICONS: Record<string, typeof Rocket> = {
  'free-trial': Rocket,
  starter: Briefcase,
  agency: Layers,
  'agency-pro': Building2,
};

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const [annual, setAnnual] = useState<boolean>(false);

  return (
    <section id="pricing" className="bg-white py-20 lg:py-24 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-cobalt-700 mb-2">
              Simple Pricing: Start Free, Upgrade as You Grow
            </p>
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
              style={{ textWrap: 'balance' }}
            >
              Pay Small, Hire Big
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Scale your recruitment with AI-driven screening. Choose a plan that matches your growth velocity.
            </p>
          </div>

          {/* Billing cycle segmented control */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                !annual ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                annual ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Annual (Save 20%)
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const Icon = PLAN_ICONS[plan.id] || Briefcase;
            const displayedPrice =
              plan.monthlyPricePkr === 0
                ? 0
                : annual
                  ? Math.round(plan.monthlyPricePkr * 0.8)
                  : plan.monthlyPricePkr;

            const isFeatured = Boolean(plan.featured);

            return (
              <div
                key={plan.id}
                className={`rounded-xl p-6 flex flex-col justify-between transition-colors duration-150 ${
                  isFeatured
                    ? 'bg-navy-900 text-white border border-navy-900'
                    : 'bg-white text-navy-900 border border-slate-200 hover:border-cobalt-500/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        isFeatured ? 'bg-navy-800 text-blue-300' : 'bg-cobalt-50 text-cobalt-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {plan.highlightNote && (
                      <span className="text-xs font-semibold text-emerald-300">
                        {plan.highlightNote}
                      </span>
                    )}
                  </div>

                  <h3 className={`text-lg font-bold tracking-tight ${isFeatured ? 'text-white' : 'text-navy-900'}`}>
                    {plan.name}
                  </h3>

                  <div className="mt-3">
                    <div className="flex items-baseline gap-1 flex-wrap">
                      <span className="font-mono text-2xl font-semibold tabular-nums">
                        Rs. {displayedPrice.toLocaleString('en-US')}
                      </span>
                      {plan.monthlyPricePkr > 0 && (
                        <span className={`text-xs ${isFeatured ? 'text-slate-300' : 'text-slate-500'}`}>
                          / month
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-1 font-mono tabular-nums ${isFeatured ? 'text-blue-200' : 'text-slate-500'}`}>
                      {plan.monthlyPricePkr > 0 && annual
                        ? `Billed annually · ${plan.perCvCostLabel}`
                        : plan.perCvCostLabel}
                    </p>
                  </div>

                  <ul className={`mt-6 pt-5 border-t space-y-3 text-sm ${isFeatured ? 'border-slate-700 text-slate-200' : 'border-slate-100 text-slate-600'}`}>
                    <li className="flex items-start gap-2">
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isFeatured ? 'text-emerald-400' : 'text-emerald-600'}`} />
                      <span>{plan.cvsLimit}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isFeatured ? 'text-emerald-400' : 'text-emerald-600'}`} />
                      <span>{plan.jobsLimit}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isFeatured ? 'text-emerald-400' : 'text-emerald-600'}`} />
                      <span>{plan.validity}</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan, annual)}
                  className={`mt-7 w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    isFeatured
                      ? 'bg-cobalt-600 hover:bg-cobalt-500 text-white'
                      : 'bg-slate-100 hover:bg-navy-900 text-navy-900 hover:text-white'
                  }`}
                >
                  {plan.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
