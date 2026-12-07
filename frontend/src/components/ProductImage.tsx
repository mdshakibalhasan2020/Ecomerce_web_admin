import { imageSrc } from '@/lib/api';
import { ImageIcon } from './Icons';

export function ProductImage({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
  const url = imageSrc(src);
  if (!url) {
    return (
      <div className={`flex items-center justify-center bg-moss-light text-moss/60 ${className}`}>
        <ImageIcon />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={`object-cover ${className}`} loading="lazy" />;
}
