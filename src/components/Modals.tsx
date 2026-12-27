import React, { useState } from 'react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { CONTACT_INFO } from '../data/content';
import { FooterDoc, PricingPlan } from '../types';

interface InquiryModalProps {
  open: boolean;
  selectedPlan: PricingPlan | null;
  annual: boolean;
  onClose: () => void;
}

export function InquiryModal({ open, selectedPlan, annual, onClose }: InquiryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ referenceId: string; message: string } | null>(null);

  if (!open) return null;

  const planLabel = selectedPlan
    ? `${selectedPlan.name}${selectedPlan.monthlyPricePkr > 0 ? ` (${annual ? 'Annual' : 'Monthly'})` : ''}`
    : 'Free Trial (25 CVs)';

  const handleClose = () => {
    setError(null);
    setConfirmation(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !email.includes('@')) {
      setError('Please enter your full name and a valid work email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, company, phone, plan: planLabel }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Could not submit request. Please try again.');
        return;
      }
      setConfirmation({ referenceId: data.referenceId, message: data.message });
      setName('');
      setEmail('');
      setCompany('');
      setPhone('');
    } catch {
      setError(`Network error while submitting request. Please call ${CONTACT_INFO.phoneDisplay} or try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cobalt-700">Get Started</p>
            <h3 id="inquiry-modal-title" className="text-xl font-bold text-navy-900 mt-0.5">
              {confirmation ? 'Request Received' : planLabel}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-navy-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmation ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3 p-4 bg-emerald-soft border border-emerald-200 rounded-lg text-sm text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Thank you!</p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800">{confirmation.message}</p>
                <p className="mt-2 font-mono text-xs text-emerald-700">
                  Reference: {confirmation.referenceId}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-cobalt-700 rounded-lg transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="inq-name" className="block text-xs font-medium text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                id="inq-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cobalt-600"
              />
            </div>

            <div>
              <label htmlFor="inq-email" className="block text-xs font-medium text-slate-700 mb-1">
                Work Email *
              </label>
              <input
                id="inq-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cobalt-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="inq-company" className="block text-xs font-medium text-slate-700 mb-1">
                  Company / Agency
                </label>
                <input
                  id="inq-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Organization"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                />
              </div>
              <div>
                <label htmlFor="inq-phone" className="block text-xs font-medium text-slate-700 mb-1">
                  Phone / WhatsApp
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 3XX XXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cobalt-600"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-cobalt-700 hover:bg-navy-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Continue with {selectedPlan ? selectedPlan.name : 'Free Trial'}</span>
              )}
            </button>

            <p className="text-center text-xs text-slate-500">
              No credit card required · Direct support at {CONTACT_INFO.phoneDisplay}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

interface DocModalProps {
  doc: FooterDoc | null;
  onClose: () => void;
  onOpenTrial: () => void;
}

export function DocModal({ doc, onClose, onOpenTrial }: DocModalProps) {
  if (!doc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cobalt-700">{doc.category}</p>
            <h3 id="doc-modal-title" className="text-xl font-bold text-navy-900 mt-0.5">
              {doc.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-navy-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-600 leading-relaxed">{doc.summary}</p>

        <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
          {doc.highlights.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-navy-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-navy-900 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTrial();
            }}
            className="px-5 py-2 text-sm font-semibold text-white bg-cobalt-700 hover:bg-navy-900 rounded-lg transition-colors cursor-pointer"
          >
            Try Now Free
          </button>
        </div>
      </div>
    </div>
  );
}
