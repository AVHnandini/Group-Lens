import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FolderCheck, ShieldCheck, Trash2 } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useAppHooks';

export const PrivacyControlSection: React.FC = () => {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="py-16 lg:py-24 bg-white border-b border-[#DCEBFF]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#DCEBFF] bg-[#F4F8FF] p-8 sm:p-10 lg:p-14 grid lg:grid-cols-12 gap-10 items-center"
        >
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-bold text-[#2675E8]">
              Privacy & Transparency
            </p>
            <h2 className="gl-section-title font-extrabold text-[#123B75]">
              Your conversations deserve control.
            </h2>
            <p className="gl-body-copy text-[#52647B]">
              GroupLens complements WhatsApp rather than replacing it. It never
              connects to private WhatsApp databases or performs live chat
              scraping—it only organizes authorized group exports that you
              explicitly choose to import and manage.
            </p>
            <div className="pt-1">
              <Link
                to="/settings"
                className="inline-flex items-center gap-2 rounded-xl border border-[#DCEBFF] bg-white px-5 py-3 text-sm font-semibold text-[#123B75] hover:border-[#2675E8] hover:text-[#2675E8] transition-colors"
              >
                Manage Imported Content in Settings
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5 flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#2675E8]">
                <FolderCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#123B75]">
                  Authorized Exports Only
                </h3>
                <p className="text-sm text-[#52647B] mt-1 leading-relaxed">
                  You decide which `.txt` or `.zip` group exports to import. No
                  background syncing or unauthorized database access.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5 flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#2675E8]">
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#123B75]">
                  Direct Archive Management
                </h3>
                <p className="text-sm text-[#52647B] mt-1 leading-relaxed">
                  Hide or remove imported group records anytime from your
                  Settings workspace without affecting your original WhatsApp
                  conversations.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCEBFF] bg-white p-5 flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#2675E8]">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#123B75]">
                  Honest Frontend Boundary
                </h3>
                <p className="text-sm text-[#52647B] mt-1 leading-relaxed">
                  This release uses clearly labeled sample data and never stores
                  passwords in browser storage ahead of Java Spring Boot API
                  integration.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
