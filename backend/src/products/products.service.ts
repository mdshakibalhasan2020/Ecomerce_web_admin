import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { Category } from '../categories/category.entity';
import { CreateProductDto, ProductQueryDto, UpdateProductDto } from './products.dto';
import { SAMPLE_CATALOG } from './sample-catalog';

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(
    @InjectRepository(Product) private repo: Repository<Product>,
    @InjectRepository(Category) private categories: Repository<Category>,
  ) {}

  // Fill an empty store with a starter catalog so the site isn't blank on first run.
  async onModuleInit() {
    if ((await this.repo.count()) > 0) return;
    for (const group of SAMPLE_CATALOG) {
      let category = await this.categories.findOne({ where: { name: group.category } });
      if (!category) category = await this.categories.save(this.categories.create({ name: group.category }));
      for (const p of group.products) {
        await this.repo.save(this.repo.create({ ...p, category }));
      }
    }
    console.log('Seeded sample products');
  }

  findAll(q: ProductQueryDto, includeHidden = false) {
    const qb = this.repo.createQueryBuilder('p').leftJoinAndSelect('p.category', 'c');
    if (!includeHidden) qb.andWhere('p.isActive = true');
    if (q.search) {
      qb.andWhere('(p.name ILIKE :s OR p.description ILIKE :s)', { s: `%${q.search}%` });
    }
    if (q.categoryId) qb.andWhere('c.id = :cid', { cid: q.categoryId });
    if (q.sort === 'price_asc') qb.orderBy('p.price', 'ASC');
    else if (q.sort === 'price_desc') qb.orderBy('p.price', 'DESC');
    else qb.orderBy('p.createdAt', 'DESC');
    return qb.getMany();
  }

  async findOne(id: number, includeHidden = false) {
    const product = await this.repo.findOne({ where: { id } });
    if (!product || (!product.isActive && !includeHidden)) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async create(dto: CreateProductDto) {
    const { categoryId, ...data } = dto;
    const product = this.repo.create(data);
    product.category = categoryId ? await this.categories.findOne({ where: { id: categoryId } }) : null;
    return this.repo.save(product);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id, true);
    const { categoryId, ...data } = dto;
    Object.assign(product, data);
    if (categoryId !== undefined) {
      product.category = categoryId ? await this.categories.findOne({ where: { id: categoryId } }) : null;
    }
    return this.repo.save(product);
  }

  async remove(id: number) {
    await this.repo.remove(await this.findOne(id, true));
    return { deleted: true };
  }
}
