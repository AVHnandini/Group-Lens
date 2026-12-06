import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '../common/BrandMark';

export const LandingNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#071124]/95 border-b border-white/15 shadow-[0_12px_32px_-12px_rgba(5,10,21,0.65)]'
          : 'bg-[#050A15]/95 border-b border-white/10'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <BrandMark size={32} inverted />
          <span>GroupLens</span>
        </Link>

        {/* Zone 2: Clean single-line 16px text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-[16px] font-semibold text-[#DCEBFF]"
        >
          <a
            href="#home"
            className="hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
          >
            Home
          </a>
          <Link
            to="/discover"
            className="hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
          >
            Discover
          </Link>
          <a
            href="#features"
            className="hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#about"
            className="hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
          >
            About
          </a>
          <Link
            to="/signin"
            className="hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
          >
            Sign In
          </Link>
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/signup"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#2675E8] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#65B5FF] hover:text-[#050A15] transition-colors whitespace-nowrap shrink-0"
          >
            Get Started
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#0C1C3D] text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#071124] px-4 py-4 space-y-3 shadow-xl">
          <nav className="flex flex-col space-y-1 text-[16px] font-semibold text-white">
            <a
              href="#home"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-white/10"
            >
              Home
            </a>
            <Link
              to="/discover"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-white/10"
            >
              Discover
            </Link>
            <a
              href="#features"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-white/10"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-white/10"
            >
              How It Works
            </a>
            <a
              href="#about"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-white/10"
            >
              About
            </a>
            <Link
              to="/signin"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-white/10"
            >
              Sign In
            </Link>
          </nav>
          <Link
            to="/signup"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center rounded-xl bg-[#2675E8] px-4 py-3 text-[15px] font-semibold text-white"
          >
            Get Started
          </Link>
        </div>
      )}
    </header>
  );
};
