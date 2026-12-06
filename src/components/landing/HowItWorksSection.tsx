import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useAppHooks';
import { PerspectiveTiltCard } from './PerspectiveTiltCard';

const STEPS = [
  {
    num: '01.',
    title: 'Export your group chat.',
    description:
      'Use WhatsApp’s standard Export Chat option on an authorized group conversation to generate a .txt transcript or .zip media archive.',
  },
  {
    num: '02.',
    title: 'Import your authorized export.',
    description:
      'Upload the export file inside GroupLens. You decide which archives enter your workspace and can manage or remove them anytime.',
  },
  {
    num: '03.',
    title: 'GroupLens organizes available content.',
    description:
      'Documents, photos, videos, links, and message context are structured around every group member who shared them.',
  },
  {
    num: '04.',
    title: 'Discover what you need.',
    description:
      'Choose a group, pick the sender you remember, filter by resource type, and preview the exact asset in seconds.',
  },
];

export const HowItWorksSection: React.FC = () => {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="py-16 lg:py-24 bg-[#F4F8FF] border-b border-[#DCEBFF]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-bold text-[#2675E8]">How It Works</p>
            <h2 className="gl-section-title font-extrabold text-[#123B75]">
              Four simple steps from chat export to discovery
            </h2>
          </div>
          <Link
            to="/import"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#2675E8] hover:text-[#123B75] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Try the Export Simulation</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="flex"
            >
              <PerspectiveTiltCard
                maxTilt={7}
                className="w-full rounded-3xl border border-[#DCEBFF] bg-white p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#2675E8] transition-colors shadow-sm"
              >
                <div className="space-y-4">
                  <span className="inline-block text-2xl font-extrabold text-[#2675E8] tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#123B75] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#52647B] leading-relaxed">
                    {step.description}
                  </p>
                </div>
                <div className="h-[2px] w-12 bg-[#DCEBFF]" aria-hidden="true" />
              </PerspectiveTiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
