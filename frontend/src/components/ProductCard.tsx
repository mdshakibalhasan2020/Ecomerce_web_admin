import Link from 'next/link';
import type { Product } from '@/lib/types';
import { money } from '@/lib/api';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock <= 0;
  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-white">
        <ProductImage src={product.image} alt={product.name} className="aspect-square w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">Sold out</span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-sans text-[15px] font-semibold leading-snug group-hover:text-moss">{product.name}</h3>
          {product.category && <p className="mt-0.5 text-sm text-muted">{product.category.name}</p>}
        </div>
        <p className="shrink-0 font-display text-lg font-bold">{money(product.price)}</p>
      </div>
    </Link>
  );
}
