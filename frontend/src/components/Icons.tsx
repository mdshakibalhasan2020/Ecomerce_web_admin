type P = { className?: string };
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24' };

export const BagIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
export const UserIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg {...base} className={className} aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
);
export const SearchIcon = ({ className = 'h-4 w-4' }: P) => (
  <svg {...base} className={className} aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const TrashIcon = ({ className = 'h-4 w-4' }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
);
export const PencilIcon = ({ className = 'h-4 w-4' }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M4 20h4L19 9l-4-4L4 16v4Z" /></svg>
);
export const PlusIcon = ({ className = 'h-4 w-4' }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M12 5v14M5 12h14" /></svg>
);
export const ImageIcon = ({ className = 'h-8 w-8' }: P) => (
  <svg {...base} className={className} aria-hidden><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 17-5-5-9 8" /></svg>
);
