import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';
import { Product } from '../products/product.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (o) => o.items, { onDelete: 'CASCADE' })
  order: Order;

  // Kept nullable so deleting a product doesn't erase order history.
  @ManyToOne(() => Product, { nullable: true, onDelete: 'SET NULL', eager: true })
  product: Product | null;

  // Snapshot at time of purchase
  @Column()
  productName: string;

  @Column({ nullable: true })
  productImage: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimalTransformer })
  unitPrice: number;

  @Column({ type: 'int' })
  quantity: number;
}
