import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Image as ImageIcon, Link2, MessageSquare } from 'lucide-react';
import { LANDING_WHATSAPP_MESSAGES } from '../../data/demoData';
import { useReducedMotion } from '../../hooks/useAppHooks';

export const ProblemStreamSection: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [highlightAttachments, setHighlightAttachments] = useState(false);

  return (
    <section className="py-16 lg:py-24 bg-white border-b border-[#DCEBFF]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left: Editorial Problem Argument */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-5"
        >
          <p className="text-sm font-bold text-[#2675E8]">The Daily Friction</p>

          <h2 className="gl-section-title font-extrabold text-[#123B75]">
            Everything gets shared. Nothing is easy to find.
          </h2>

          <p className="gl-body-copy text-[#52647B]">
            Group chats move quickly. One moment a teammate shares a critical
            PDF, whiteboard photo, or reference URL—and twenty minutes later it
            is buried beneath scheduling replies and voice-note follow-ups.
          </p>

          <div className="pt-2 space-y-3 text-sm sm:text-base text-[#172B4D]">
            <p className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-[#2675E8] shrink-0" />
              <span>
                Generic file names like <strong className="font-semibold">IMG_4821.jpg</strong> or{' '}
                <strong className="font-semibold">Document_Final_v3.pdf</strong> give zero clues in search.
              </span>
            </p>
            <p className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-[#2675E8] shrink-0" />
              <span>
                You rarely recall the exact upload date—but you almost always
                remember <strong className="font-semibold">who shared it</strong>.
              </span>
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setHighlightAttachments((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                highlightAttachments
                  ? 'bg-[#123B75] text-white'
                  : 'bg-[#F4F8FF] border border-[#DCEBFF] text-[#123B75] hover:border-[#2675E8]'
              }`}
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>
                {highlightAttachments
                  ? 'Show Raw Chronological Chatter'
                  : 'Spot Buried Assets in Stream'}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Right: Creative Message-Stream Illustration */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <div className="rounded-3xl border border-[#DCEBFF] bg-[#F4F8FF] p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DCEBFF]">
              <div>
                <p className="text-sm font-bold text-[#123B75]">
                  Product & UX Cohort — Exported Thread
                </p>
                <p className="text-xs text-[#52647B]">
                  {highlightAttachments
                    ? 'Highlighting 3 shared resources hidden inside chat noise'
                    : 'Unstructured chronological conversation stream'}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#2675E8] tabular-nums">
                3,412 messages
              </span>
            </div>

            <div className="space-y-2.5">
              {LANDING_WHATSAPP_MESSAGES.map((msg, idx) => {
                const hasAsset = Boolean(msg.attachment);
                const dimmed = highlightAttachments && !hasAsset;
                const emphasized = highlightAttachments && hasAsset;

                return (
                  <motion.div
                    key={msg.id}
                    initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className={`rounded-2xl border p-4 transition-all duration-300 ${
                      emphasized
                        ? 'bg-white border-[#2675E8] shadow-md'
                        : dimmed
                        ? 'bg-white/50 border-[#DCEBFF] opacity-40'
                        : 'bg-white border-[#DCEBFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-[#123B75]">
                        {msg.sender}
                      </span>
                      <span className="text-[11px] text-[#52647B] tabular-nums">
                        {msg.time}
                      </span>
                    </div>
                    <p className="text-sm text-[#172B4D] leading-relaxed">
                      {msg.text}
                    </p>
                    {msg.attachment && (
                      <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-[#F4F8FF] border border-[#DCEBFF] px-3.5 py-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2675E8] text-white">
                          {msg.attachment.type === 'pdf' && (
                            <FileText className="w-4 h-4" aria-hidden="true" />
                          )}
                          {msg.attachment.type === 'image' && (
                            <ImageIcon className="w-4 h-4" aria-hidden="true" />
                          )}
                          {msg.attachment.type === 'link' && (
                            <Link2 className="w-4 h-4" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#172B4D] truncate">
                            {msg.attachment.label}
                          </p>
                          <p className="text-[11px] text-[#52647B] tabular-nums">
                            {msg.attachment.meta}
                          </p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
