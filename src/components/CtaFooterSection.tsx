import { ArrowRight, Download, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_NAME, CONTACT_INFO, FOOTER_SECTIONS } from '../data/content';
import { FooterDoc } from '../types';

interface CtaFooterSectionProps {
  onOpenTrial: () => void;
  onOpenDoc: (doc: FooterDoc) => void;
}

export function CtaFooterSection({ onOpenTrial, onOpenDoc }: CtaFooterSectionProps) {
  const handleLinkClick = (doc: FooterDoc) => {
    if (doc.label === 'How It Works') {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (doc.label === 'Live Screener') {
      document.getElementById('live-workbench')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onOpenDoc(doc);
  };

  return (
    <>
      {/* High-impact Conversion Band */}
      <section className="bg-navy-900 text-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-blue-300 mb-3">Get On Board</p>
              <h2
                className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Save Hours Everyday. Hire Better.
              </h2>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Upload CVs and get instant ranked results with {BRAND_NAME}. Streamline your hiring process today.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenTrial}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-cobalt-600 hover:bg-cobalt-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                >
                  <span>Try Now Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-400">No Credit Card Required</span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-navy-800/80 border border-slate-700/80 rounded-xl p-6 sm:p-8">
              <p className="text-sm font-semibold text-white">
                Need Help? Contact Our Sales Team
              </p>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                Reach out directly for Starter, Agency, or Agency Pro onboarding and team demos.
              </p>

              <div className="mt-6 space-y-4">
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="flex items-center gap-3 text-sm font-mono text-white hover:text-blue-300 transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-navy-900 flex items-center justify-center text-blue-300 shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span>{CONTACT_INFO.phoneDisplay}</span>
                </a>

                <a
                  href={CONTACT_INFO.emailHref}
                  className="flex items-center gap-3 text-sm text-white hover:text-blue-300 transition-colors break-all"
                >
                  <span className="w-9 h-9 rounded-lg bg-navy-900 flex items-center justify-center text-blue-300 shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <span>{CONTACT_INFO.email}</span>
                </a>

                <div className="flex items-center gap-3 text-sm text-slate-200">
                  <span className="w-9 h-9 rounded-lg bg-navy-900 flex items-center justify-center text-blue-300 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <span>{CONTACT_INFO.address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 5-column Quiet Footer */}
      <footer className="bg-navy-950 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-6">
            {Object.entries(FOOTER_SECTIONS).map(([heading, items]) => (
              <div key={heading}>
                <h3 className="text-sm font-semibold text-white mb-4">{heading}</h3>
                <ul className="space-y-2.5 text-xs sm:text-sm">
                  {items.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => handleLinkClick(item)}
                        className="text-left text-slate-400 hover:text-white transition-colors duration-150 cursor-pointer"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs">
            <span className="text-slate-300 font-semibold">Project Downloads:</span>
            <a
              href="/downloads/HirePulse_AI_Project.zip"
              download
              className="inline-flex items-center gap-1.5 text-blue-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Full Project (.zip)</span>
            </a>
            <a
              href="/downloads/HirePulse_AI_Project_Documentation.docx"
              download
              className="inline-flex items-center gap-1.5 text-blue-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Documentation (.docx)</span>
            </a>
            <a
              href="/downloads/HirePulse_AI_Presentation.html"
              download
              className="inline-flex items-center gap-1.5 text-blue-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Slides (.html)</span>
            </a>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-800/60 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <div className="flex items-center gap-2.5 text-white font-semibold text-sm whitespace-nowrap">
                <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                  <rect width="28" height="28" rx="7" fill="#132D52" />
                  <path
                    d="M5 14.5H9.5L12 9L15.5 19L18 13H23"
                    stroke="#3B82F6"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="22.5" cy="13" r="1.6" fill="#34D399" />
                </svg>
                <span>{BRAND_NAME}</span>
              </div>
              <span className="text-xs text-slate-400">
                {CONTACT_INFO.address} · {CONTACT_INFO.phoneDisplay} · {CONTACT_INFO.email}
              </span>
            </div>

            <p className="text-xs text-slate-500 whitespace-nowrap">
              &copy; {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
