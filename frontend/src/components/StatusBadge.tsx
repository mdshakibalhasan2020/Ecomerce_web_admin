import type { OrderStatus } from '@/lib/types';

const styles: Record<OrderStatus, string> = {
  pending: 'bg-marigold-light text-[#8A5A12]',
  processing: 'bg-sky-100 text-sky-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-moss-light text-moss-dark',
  cancelled: 'bg-red-100 text-danger',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
