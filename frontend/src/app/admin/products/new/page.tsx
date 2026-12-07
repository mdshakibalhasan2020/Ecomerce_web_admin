import { PageHeader } from '@/components/admin/PageHeader';
import { ProductForm } from '@/components/admin/ProductForm';

export default function NewProduct() {
  return (
    <>
      <PageHeader title="Add product" />
      <ProductForm />
    </>
  );
}
