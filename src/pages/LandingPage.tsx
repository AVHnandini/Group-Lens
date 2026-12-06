import React, { useCallback, useState } from 'react';
import { useDocumentTitle, useReducedMotion } from '../hooks/useAppHooks';
import { SharedItem } from '../types/domain';
import { ContentPreviewModal } from '../components/discovery/ContentPreviewModal';
import { FeatureHorizontalShowcase } from '../components/landing/FeatureHorizontalShowcase';
import { FinalCtaAndFooter } from '../components/landing/FinalCtaAndFooter';
import { HeroLensSection } from '../components/landing/HeroLensSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { PrivacyControlSection } from '../components/landing/PrivacyControlSection';
import { ProblemStreamSection } from '../components/landing/ProblemStreamSection';
import { ProductPreviewSection } from '../components/landing/ProductPreviewSection';
import { SolutionConnectionSection } from '../components/landing/SolutionConnectionSection';
import { TrizenLogoIntro } from '../components/landing/TrizenLogoIntro';
import { LandingNavbar } from '../components/navigation/LandingNavbar';

const INTRO_SESSION_KEY = 'grouplens_intro_played_v3';

export const LandingPage: React.FC = () => {
  useDocumentTitle('GroupLens — See Everything. Find Anything.');
  const reducedMotion = useReducedMotion();
  const [previewItem, setPreviewItem] = useState<SharedItem | null>(null);

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  });

  const [introKey, setIntroKey] = useState(0);

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage access restrictions
    }
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  }, []);

  const introComplete = !showIntro || reducedMotion;

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#172B4D]">
      {showIntro && !reducedMotion && (
        <TrizenLogoIntro key={introKey} onComplete={handleIntroComplete} />
      )}

      <LandingNavbar />

      <main>
        <HeroLensSection
          onPreviewItem={setPreviewItem}
          introComplete={introComplete}
        />
        <ProblemStreamSection />
        <SolutionConnectionSection onPreviewItem={setPreviewItem} />
        <FeatureHorizontalShowcase />
        <ProductPreviewSection onPreviewItem={setPreviewItem} />
        <HowItWorksSection />
        <PrivacyControlSection />
      </main>

      <FinalCtaAndFooter onReplayIntro={handleReplayIntro} />

      <ContentPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
};
