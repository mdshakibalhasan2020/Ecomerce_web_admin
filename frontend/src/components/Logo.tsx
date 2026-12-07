import Link from 'next/link';
import { Michroma } from 'next/font/google';

const wordmark = Michroma({ subsets: ['latin'], weight: '400' });

// The 3D-printer mark that stands in for the "O" in CONTOURLAB.
function PrinterMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" className={className} aria-hidden>
      <path d="M3 3.5h18M4 3.5v16M20 3.5v16" />
      <path d="M2.5 19.5h19M5 19.5v1.5M19 19.5v1.5" />
      <rect x="9.5" y="5" width="5" height="3.2" rx="0.6" />
      <path d="M12 8.2v1.6M11.2 9.8h1.6L12 11z" />
      <rect x="9.8" y="13.5" width="4.4" height="3.6" />
      <path d="M6.5 17.1h11" />
    </svg>
  );
}

export function Logo({ href = '/', light = false, size = 'md' }: { href?: string; light?: boolean; size?: 'md' | 'lg' }) {
  return (
    <Link
      href={href}
      aria-label="ContourLab home"
      className={`${wordmark.className} inline-flex items-center leading-none tracking-[0.04em] ${light ? 'text-white' : 'text-moss-dark'} ${size === 'lg' ? 'text-2xl' : 'text-[15px] sm:text-[17px]'}`}
    >
      <span>CONT</span>
      <PrinterMark className="mx-[0.04em] h-[1.2em] w-[1.2em] -translate-y-[0.04em]" />
      <span>URLAB</span>
    </Link>
  );
}
