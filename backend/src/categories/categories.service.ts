import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './categories.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private repo: Repository<Category>) {}

  findAll() {
    return this.repo
      .createQueryBuilder('c')
      .loadRelationCountAndMap('c.productCount', 'c.products')
      .orderBy('c.name', 'ASC')
      .getMany();
  }

  async findOne(id: number) {
    const cat = await this.repo.findOne({ where: { id } });
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async create(dto: CreateCategoryDto) {
    await this.assertNameFree(dto.name);
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateCategoryDto) {
    const cat = await this.findOne(id);
    if (dto.name && dto.name !== cat.name) await this.assertNameFree(dto.name);
    Object.assign(cat, dto);
    return this.repo.save(cat);
  }

  async remove(id: number) {
    await this.repo.remove(await this.findOne(id));
    return { deleted: true };
  }

  private async assertNameFree(name: string) {
    if (await this.repo.findOne({ where: { name } })) {
      throw new ConflictException('A category with this name already exists');
    }
  }
}
