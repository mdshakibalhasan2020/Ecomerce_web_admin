'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, money } from '@/lib/api';
import type { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { ProductImage } from '@/components/ProductImage';
import { ErrorNote, Loading } from '@/components/States';

export default function ProductPage({ params }: { params: { id: string } }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { add, lines } = useCart();

  useEffect(() => {
    api<Product>(`/products/${params.id}`).then(setProduct).catch((e) => setError(e.message));
  }, [params.id]);

  if (error) return <div className="pt-12"><ErrorNote message={error} /></div>;
  if (!product) return <Loading />;

  const inCart = lines.find((l) => l.productId === product.id)?.quantity ?? 0;
  const available = product.stock - inCart;

  return (
    <div className="pt-8">
      <nav className="mb-6 text-sm text-muted">
        <Link href="/" className="hover:text-ink">Shop</Link>
        {product.category && <> / <span>{product.category.name}</span></>}
      </nav>
      <div className="grid gap-10 md:grid-cols-2 md:gap-14">
        <ProductImage src={product.image} alt={product.name} className="aspect-square w-full rounded-3xl" />
        <div className="md:pt-6">
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-4 font-display text-3xl font-bold text-moss">{money(product.price)}</p>
          <p className="mt-6 max-w-prose whitespace-pre-line leading-relaxed text-ink/85">{product.description}</p>

          <p className="mt-6 text-sm text-muted">
            {product.stock <= 0 ? 'Out of stock' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock, ships in 2 days'}
          </p>

          {product.stock > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-line bg-white">
                <button className="h-11 w-11 text-lg" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
                <button className="h-11 w-11 text-lg" onClick={() => setQty((q) => Math.min(available, q + 1))} aria-label="Increase quantity">+</button>
              </div>
              <button
                className="btn-primary h-11 px-8"
                disabled={available <= 0}
                onClick={() => { add(product, qty); setAdded(true); setQty(1); }}
              >
                {available <= 0 ? 'All stock is in your cart' : 'Add to cart'}
              </button>
            </div>
          )}
          {added && (
            <p className="mt-4 text-sm" role="status">
              Added to cart. <Link href="/cart" className="font-semibold text-moss underline">View cart</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
