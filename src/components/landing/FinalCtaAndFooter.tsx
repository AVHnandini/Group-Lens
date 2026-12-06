import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, RotateCcw, X } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useAppHooks';
import { BrandMark } from '../common/BrandMark';

interface FinalCtaAndFooterProps {
  onReplayIntro?: () => void;
}

export const FinalCtaAndFooter: React.FC<FinalCtaAndFooterProps> = ({
  onReplayIntro,
}) => {
  const reducedMotion = useReducedMotion();
  const [infoModal, setInfoModal] = useState<'terms' | 'contact' | null>(null);

  return (
    <>
      {/* Final CTA */}
      <section className="py-16 lg:py-24 bg-[#123B75] text-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="max-w-2xl space-y-4"
          >
            <p className="text-sm font-bold text-[#65B5FF]">
              See Everything. Find Anything.
            </p>
            <h2 className="gl-section-title font-extrabold text-white">
              Stop searching through conversations. Start discovering.
            </h2>
            <p className="gl-body-copy text-[#DCEBFF]">
              Remember who shared it. Find everything across your imported group
              records.
            </p>
          </motion.div>

          <div className="shrink-0">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#2675E8] px-7 py-4 text-base font-semibold text-white hover:bg-[#65B5FF] hover:text-[#123B75] transition-colors whitespace-nowrap"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quiet Structured Footer */}
      <footer className="bg-white border-t border-[#DCEBFF] text-[#52647B] py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5 text-lg font-extrabold text-[#123B75]">
              <BrandMark size={28} />
              <span>GroupLens</span>
            </div>
            <p className="text-sm text-[#52647B] max-w-sm leading-relaxed">
              See Everything. Find Anything. A sender-based content discovery
              platform for authorized WhatsApp group exports.
            </p>
            <p className="text-xs text-[#52647B]">
              GroupLens complements WhatsApp and does not provide live database
              access.
            </p>
            {onReplayIntro && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2675E8] hover:text-[#123B75] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replay 10s Opening Intro</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-[#123B75]">Product</p>
            <ul className="space-y-2">
              <li>
                <Link to="/dashboard" className="hover:text-[#2675E8] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/groups" className="hover:text-[#2675E8] transition-colors">
                  Groups
                </Link>
              </li>
              <li>
                <Link to="/discover" className="hover:text-[#2675E8] transition-colors">
                  Discover
                </Link>
              </li>
              <li>
                <Link to="/import" className="hover:text-[#2675E8] transition-colors">
                  Import Export
                </Link>
              </li>
              <li>
                <a href="#features" className="hover:text-[#2675E8] transition-colors">
                  Features
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-[#123B75]">Company & Legal</p>
            <ul className="space-y-2">
              <li>
                <a href="#about" className="hover:text-[#2675E8] transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#2675E8] transition-colors">
                  Privacy
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('terms')}
                  className="hover:text-[#2675E8] transition-colors text-left"
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('contact')}
                  className="hover:text-[#2675E8] transition-colors text-left"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Terms / Contact Notice Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#123B75]/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#DCEBFF] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold text-[#123B75]">
                {infoModal === 'terms'
                  ? 'GroupLens Terms of Use'
                  : 'Contact GroupLens'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCEBFF] text-[#52647B] hover:text-[#172B4D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {infoModal === 'terms' ? (
              <p className="text-sm text-[#52647B] leading-relaxed">
                GroupLens is a complementary discovery platform designed solely
                for authorized WhatsApp group exports. Users are responsible for
                only importing chat archives they have permission to organize.
              </p>
            ) : (
              <div className="space-y-2 text-sm text-[#52647B]">
                <p>
                  Questions about GroupLens or the upcoming Java Spring Boot API
                  integration?
                </p>
                <p className="font-bold text-[#123B75]">
                  hello@grouplens.demo
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
