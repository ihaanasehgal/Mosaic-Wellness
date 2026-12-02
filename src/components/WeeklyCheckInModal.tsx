import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CheckInChanges, CheckInConsistency } from '../types';
import { getCheckInBodiResponse } from '../utils/bodiDialogue';
import { getTodayKey } from '../utils/dateUtils';
import { BodiMascot } from './BodiMascot';

const CONSISTENCY_OPTIONS: CheckInConsistency[] = [
  "I've been consistent.",
  "I've missed a few days.",
  "I've stopped using the product.",
  "I'm unsure if I'm using it correctly."
];

const CHANGES_OPTIONS: CheckInChanges[] = [
  'Yes, positive changes.',
  'No noticeable changes yet.',
  'Some concerns or irritation.',
  'Too early to tell.'
];

export const WeeklyCheckInModal: React.FC = () => {
  const { state, isCheckInOpen, closeCheckIn, addCheckIn, setActiveTab } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [consistency, setConsistency] = useState<CheckInConsistency | null>(null);
  const [changes, setChanges] = useState<CheckInChanges | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string>('Overall routine');
  const [notes, setNotes] = useState<string>('');
  const [resultMeta, setResultMeta] = useState<ReturnType<typeof getCheckInBodiResponse> | null>(
    null
  );

  const resetAndClose = () => {
    closeCheckIn();
    window.setTimeout(() => {
      setStep(1);
      setConsistency(null);
      setChanges(null);
      setSelectedProduct('Overall routine');
      setNotes('');
      setResultMeta(null);
    }, 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consistency || !changes) return;

    const response = getCheckInBodiResponse(consistency, changes);
    addCheckIn({
      date: getTodayKey(),
      consistencyAnswer: consistency,
      changesAnswer: changes,
      productName: selectedProduct,
      notes: notes.trim(),
      bodiResponse: response.message,
      flaggedSafety: response.flaggedSafety
    });
    setResultMeta(response);
    setStep(4);
  };

  return (
    <AnimatePresence>
      {isCheckInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkin-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Modal panel */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-black/10 overflow-hidden max-h-[90vh] flex flex-col pb-safe"
          >
            {/* Mobile sheet drag handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center" aria-hidden="true">
              <span className="w-10 h-1.5 rounded-full bg-black/15" />
            </div>

            {/* Header */}
            <div className="px-5 sm:px-6 pt-3 sm:pt-5 pb-4 border-b border-black/[0.06] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono-editorial text-[#76628C]">
                  The 30-Second Check-In
                </p>
                <h2 id="checkin-modal-title" className="text-lg font-bold text-[#111111]">
                  {step === 4 ? 'Check-in saved' : `Question ${step} of 3`}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close check-in"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C5C66] hover:bg-[#F8F7FA] hover:text-[#111111] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {step === 1 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-4 bg-[#F4F1F8] rounded-2xl p-4">
                    <BodiMascot expression="curious" size="sm" animateFloat={false} />
                    <p className="text-base font-semibold text-[#111111] leading-snug">
                      “Hey! How has your routine been going?”
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {CONSISTENCY_OPTIONS.map((option) => {
                      const active = consistency === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            setConsistency(option);
                            setStep(2);
                          }}
                          className={`w-full text-left min-h-[52px] px-4 py-3.5 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            active
                              ? 'border-[#359F91] bg-[#EDF7F5] text-[#111111]'
                              : 'border-black/10 bg-white hover:border-[#76628C]/50 hover:bg-[#F8F7FA] text-[#111111]'
                          }`}
                        >
                          <span>{option}</span>
                          <ArrowRight className="w-4 h-4 text-[#5C5C66] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-4 bg-[#F4F1F8] rounded-2xl p-4">
                    <BodiMascot expression="curious" size="sm" animateFloat={false} />
                    <p className="text-base font-semibold text-[#111111] leading-snug">
                      “Have you noticed any changes?”
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {CHANGES_OPTIONS.map((option) => {
                      const active = changes === option;
                      const isConcern = option === 'Some concerns or irritation.';
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            setChanges(option);
                            setStep(3);
                          }}
                          className={`w-full text-left min-h-[52px] px-4 py-3.5 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            active
                              ? isConcern
                                ? 'border-[#E96369] bg-[#FDF0F1] text-[#111111]'
                                : 'border-[#359F91] bg-[#EDF7F5] text-[#111111]'
                              : 'border-black/10 bg-white hover:border-[#76628C]/50 hover:bg-[#F8F7FA] text-[#111111]'
                          }`}
                        >
                          <span>{option}</span>
                          <ArrowRight className="w-4 h-4 text-[#5C5C66] shrink-0" />
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-medium text-[#5C5C66] hover:text-[#111111] cursor-pointer"
                  >
                    ← Back to Question 1
                  </button>
                </div>
              )}

              {step === 3 && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center gap-4 bg-[#F4F1F8] rounded-2xl p-4">
                    <BodiMascot expression="happy" size="sm" animateFloat={false} />
                    <p className="text-base font-semibold text-[#111111] leading-snug">
                      “Anything you’d like to tell us?”
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkin-product"
                      className="block text-xs font-mono-editorial text-[#5C5C66]"
                    >
                      Related product (optional)
                    </label>
                    <select
                      id="checkin-product"
                      value={selectedProduct}
                      onChange={(e) => setSelectedProduct(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-black/15 bg-white text-sm text-[#111111]"
                    >
                      <option value="Overall routine">Overall routine</option>
                      {state.routineProducts.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="checkin-notes"
                      className="block text-xs font-mono-editorial text-[#5C5C66]"
                    >
                      Short note (saved to your progress journal)
                    </label>
                    <textarea
                      id="checkin-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Morning routine feels easy now, or a question about timing..."
                      className="w-full p-3.5 rounded-xl border border-black/15 bg-white text-sm text-[#111111] placeholder:text-[#5C5C66]/60 resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-medium text-[#5C5C66] hover:text-[#111111] cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      Save check-in
                    </button>
                  </div>
                </form>
              )}

              {step === 4 && resultMeta && (
                <div className="space-y-5">
                  <div className="flex flex-col items-center text-center gap-3 pt-1">
                    <BodiMascot expression={resultMeta.expression} size="lg" />
                    <p className="text-base font-medium text-[#111111] leading-relaxed max-w-md">
                      “{resultMeta.message}”
                    </p>
                  </div>

                  {/* Safety & irritation guidance — never recommends continuing or altering treatment */}
                  {resultMeta.flaggedSafety && (
                    <div className="rounded-2xl bg-[#FDF0F1] border border-[#E96369]/30 p-4 space-y-2.5 text-left">
                      <div className="flex items-center gap-2 text-[#B8323A] font-semibold text-sm">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        Product safety & care guidance
                      </div>
                      <p className="text-xs text-[#111111]/85 leading-relaxed">
                        This companion app cannot evaluate skin, scalp, or medical symptoms and does not recommend continuing or modifying product use on its own.
                      </p>
                      <ul className="text-xs text-[#111111]/85 space-y-1 list-disc pl-4 leading-relaxed">
                        <li>Review the precautions and directions printed on your product packaging.</li>
                        <li>If irritation or discomfort continues, consult a qualified dermatologist or healthcare professional.</li>
                        <li>Reach out to Be Bodywise customer support for product-specific questions.</li>
                      </ul>
                      <div className="pt-1 flex flex-wrap gap-2">
                        <a
                          href="https://bebodywise.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#76628C] hover:underline"
                        >
                          Visit Be Bodywise Support
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  )}

                  {resultMeta.showInstructionsTip && !resultMeta.flaggedSafety && (
                    <div className="rounded-2xl bg-[#EFF5F9] border border-[#6299BA]/25 p-4 space-y-2 text-left">
                      <p className="text-sm font-semibold text-[#111111] flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#6299BA]" />
                        Need a quick refresher?
                      </p>
                      <p className="text-xs text-[#5C5C66] leading-relaxed">
                        Check the packaging directions in your Product Guide, or visit Be Bodywise for official usage support.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          resetAndClose();
                          setActiveTab('guide');
                        }}
                        className="text-xs font-semibold text-[#76628C] hover:underline cursor-pointer"
                      >
                        Open Product Guide →
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetAndClose();
                        setActiveTab('progress');
                      }}
                      className="h-11 px-4 rounded-xl border border-black/12 hover:bg-[#F8F7FA] text-sm font-medium text-[#111111] transition-colors cursor-pointer"
                    >
                      View Progress Timeline
                    </button>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="h-11 px-6 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
