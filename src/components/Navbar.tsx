import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onJumpToLiveCamera: () => void;
}

export function Navbar({ onJumpToLiveCamera }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handlePrimaryClick = () => {
    setMobileMenuOpen(false);
    onJumpToLiveCamera();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#overview"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          Crimeguard AI
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#live-ai"
            className="hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Live AI
          </a>
          <a
            href="#citizen-portal"
            className="hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Safety Zone
          </a>
          <a
            href="#police-console"
            className="hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Police Desk
          </a>
          <a
            href="#governance"
            className="hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900"
          >
            Techfest Spec
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Open Live AI
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-slate-700 hover:text-slate-900 rounded-lg border border-slate-200"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1.5">
          <a
            href="#live-ai"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700"
          >
            Live AI
          </a>
          <a
            href="#citizen-portal"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700"
          >
            Safety Zone
          </a>
          <a
            href="#police-console"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700"
          >
            Police Desk
          </a>
          <a
            href="#governance"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700"
          >
            Techfest Spec
          </a>
        </div>
      )}
    </header>
  );
}
