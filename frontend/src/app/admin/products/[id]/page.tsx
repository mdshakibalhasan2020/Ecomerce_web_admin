'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Product } from '@/lib/types';
import { ErrorNote, Loading } from '@/components/States';
import { PageHeader } from '@/components/admin/PageHeader';
import { ProductForm } from '@/components/admin/ProductForm';

export default function EditProduct({ params }: { params: { id: string } }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Product>(`/products/admin/${params.id}`).then(setProduct).catch((e) => setError(e.message));
  }, [params.id]);

  if (error) return <ErrorNote message={error} />;
  if (!product) return <Loading />;
  return (
    <>
      <PageHeader title={`Edit ${product.name}`} />
      <ProductForm product={product} />
    </>
  );
}
