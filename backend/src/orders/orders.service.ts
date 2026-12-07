import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { CreateOrderDto, UpdateOrderDto } from './orders.dto';
import { AuthUser } from '../common/current-user.decorator';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private repo: Repository<Order>,
    private dataSource: DataSource,
  ) {}

  // Runs in a transaction with row locks so two buyers can't oversell the same stock.
  async create(userId: number, dto: CreateOrderDto) {
    return this.dataSource.transaction(async (em) => {
      const items: OrderItem[] = [];
      let total = 0;

      for (const line of dto.items) {
        const product = await em.getRepository(Product).findOne({
          where: { id: line.productId },
          lock: { mode: 'pessimistic_write' },
          loadEagerRelations: false,
        });
        if (!product || !product.isActive) {
          throw new BadRequestException(`Product #${line.productId} is no longer available`);
        }
        if (product.stock < line.quantity) {
          throw new BadRequestException(`Only ${product.stock} left of "${product.name}"`);
        }
        product.stock -= line.quantity;
        await em.getRepository(Product).save(product);

        total += product.price * line.quantity;
        items.push(
          em.getRepository(OrderItem).create({
            product,
            productName: product.name,
            productImage: product.image,
            unitPrice: product.price,
            quantity: line.quantity,
          }),
        );
      }

      const order = em.getRepository(Order).create({
        user: { id: userId } as User,
        items,
        total: Math.round(total * 100) / 100,
        shippingName: dto.shippingName,
        phone: dto.phone,
        address: dto.address,
        note: dto.note,
      });
      const saved = await em.getRepository(Order).save(order);
      return em.getRepository(Order).findOne({ where: { id: saved.id } });
    });
  }

  findAll(status?: OrderStatus) {
    return this.repo.find({ where: status ? { status } : {}, order: { createdAt: 'DESC' } });
  }

  findMine(userId: number) {
    return this.repo.find({ where: { user: { id: userId } }, order: { createdAt: 'DESC' } });
  }

  async findOne(id: number, requester?: AuthUser) {
    const order = await this.repo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    if (requester && requester.role !== 'admin' && order.user?.id !== requester.id) {
      throw new ForbiddenException();
    }
    return order;
  }

  async update(id: number, dto: UpdateOrderDto) {
    const order = await this.findOne(id);
    if (dto.status === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED) {
      await this.restock(order);
    }
    if (order.status === OrderStatus.CANCELLED && dto.status && dto.status !== OrderStatus.CANCELLED) {
      throw new BadRequestException('A cancelled order cannot be reopened');
    }
    const changes = Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined));
    if (Object.keys(changes).length) await this.repo.update(id, changes);
    return this.findOne(id);
  }

  // Customers may cancel their own order while it is still pending.
  async cancelMine(id: number, requester: AuthUser) {
    const order = await this.findOne(id, requester);
    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Only pending orders can be cancelled');
    }
    return this.update(id, { status: OrderStatus.CANCELLED });
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    await this.repo.remove(order);
    return { deleted: true };
  }

  private async restock(order: Order) {
    for (const item of order.items) {
      if (item.product) {
        await this.dataSource.getRepository(Product).increment({ id: item.product.id }, 'stock', item.quantity);
      }
    }
  }
}
