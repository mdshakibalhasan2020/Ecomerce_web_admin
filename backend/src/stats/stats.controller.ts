import { Controller, Get, UseGuards } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { User, UserRole } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { Order, OrderStatus } from '../orders/order.entity';

@Controller('stats')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class StatsController {
  constructor(private ds: DataSource) {}

  @Get()
  async overview() {
    const orders = this.ds.getRepository(Order);
    const [products, customers, orderCount, lowStock] = await Promise.all([
      this.ds.getRepository(Product).count(),
      this.ds.getRepository(User).count({ where: { role: UserRole.CUSTOMER } }),
      orders.count(),
      this.ds.getRepository(Product).createQueryBuilder('p')
        .where('p.stock <= 5').orderBy('p.stock', 'ASC').limit(5).getMany(),
    ]);
    const revenueRow = await orders.createQueryBuilder('o')
      .select('COALESCE(SUM(o.total), 0)', 'revenue')
      .where('o.status != :c', { c: OrderStatus.CANCELLED })
      .getRawOne();
    const byStatus = await orders.createQueryBuilder('o')
      .select('o.status', 'status').addSelect('COUNT(*)::int', 'count')
      .groupBy('o.status').getRawMany();
    const recent = await orders.find({ order: { createdAt: 'DESC' }, take: 6 });

    return {
      products,
      customers,
      orders: orderCount,
      revenue: parseFloat(revenueRow.revenue),
      byStatus,
      lowStock,
      recent,
    };
  }
}
