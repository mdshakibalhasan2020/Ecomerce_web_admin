'use client';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { money } from '@/lib/api';
import { ProductImage } from '@/components/ProductImage';
import { Empty } from '@/components/States';
import { TrashIcon } from '@/components/Icons';

export default function CartPage() {
  const { lines, subtotal, setQty, remove } = useCart();

  return (
    <div className="pt-10">
      <h1 className="text-4xl font-extrabold">Your cart</h1>
      {lines.length === 0 ? (
        <div className="mt-8">
          <Empty title="Your cart is empty">
            <Link href="/" className="font-semibold text-moss underline">Browse products</Link>
          </Empty>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((l) => (
              <li key={l.productId} className="flex gap-4 py-5">
                <ProductImage src={l.image} alt={l.name} className="h-24 w-24 shrink-0 rounded-xl" />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-3">
                    <Link href={`/products/${l.productId}`} className="font-semibold hover:text-moss">{l.name}</Link>
                    <p className="font-display font-bold">{money(l.price * l.quantity)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-line bg-white text-sm">
                      <button className="h-9 w-9" onClick={() => setQty(l.productId, l.quantity - 1)} aria-label={`Decrease ${l.name}`}>−</button>
                      <span className="w-6 text-center font-semibold">{l.quantity}</span>
                      <button className="h-9 w-9" onClick={() => setQty(l.productId, l.quantity + 1)} aria-label={`Increase ${l.name}`}>+</button>
                    </div>
                    <button onClick={() => remove(l.productId)} className="flex items-center gap-1.5 text-sm text-muted hover:text-danger">
                      <TrashIcon /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="panel h-fit p-6">
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="mt-2 flex justify-between text-sm text-muted"><span>Shipping</span><span>Free</span></div>
            <div className="mt-4 flex justify-between border-t border-line pt-4 font-display text-xl font-bold">
              <span>Total</span><span>{money(subtotal)}</span>
            </div>
            <Link href="/checkout" className="btn-primary mt-6 w-full">Go to checkout</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
