import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { BRAND_NAME } from '../data/content';
import { HeroWalkthroughPlayer } from './HeroWalkthroughPlayer';

interface HeroSectionProps {
  onStartScreening: () => void;
  onOpenTrial: () => void;
}

export function HeroSection({ onStartScreening, onOpenTrial }: HeroSectionProps) {
  return (
    <section id="top" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Clear value proposition */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-cobalt-700 mb-4 tracking-normal">
              {BRAND_NAME} · Automated CV Shortlister
            </p>

            <h1
              className="text-navy-900 font-extrabold tracking-tight leading-[1.08] max-w-xl"
              style={{
                fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)',
                textWrap: 'balance',
              }}
            >
              Screen Hundreds of CVs in Minutes
            </h1>

            <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-xl">
              Our System reads, ranks and recommends the best candidates in minutes! No more manual screening. No more wasted hours.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onStartScreening}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-cobalt-700 hover:bg-navy-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-600"
              >
                <span>Screen Your CVs</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenTrial}
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
              >
                Start Free Trial
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                No Credit Card Required
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>25 Free CVs Included</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Up to 98% Accuracy</span>
            </div>
          </div>

          {/* Right column: Interactive Animated 3-Step Walkthrough Video Player */}
          <div className="lg:col-span-6 flex items-stretch">
            <HeroWalkthroughPlayer />
          </div>
        </div>

        {/* Full-width 4-column benchmark strip below the split */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">95%</p>
            <p className="text-sm text-slate-600 mt-1">Lower recruiter screening cost</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">10X</p>
            <p className="text-sm text-slate-600 mt-1">Higher recruiter productivity</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">98%</p>
            <p className="text-sm text-slate-600 mt-1">Matching accuracy on core roles</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">Rs. 10</p>
            <p className="text-sm text-slate-600 mt-1">Average cost per CV screened</p>
          </div>
        </div>
      </div>
    </section>
  );
}
