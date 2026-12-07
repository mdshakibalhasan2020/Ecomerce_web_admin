import { ConflictException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './user.entity';
import { CreateUserDto, UpdateUserDto } from './users.dto';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async onModuleInit() {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) return;
    if (await this.repo.findOne({ where: { email } })) return;
    await this.create({ name: 'Admin', email, password, role: UserRole.ADMIN });
    console.log(`Created admin account: ${email}`);
  }

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  findByEmailWithPassword(email: string) {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('LOWER(u.email) = LOWER(:email)', { email })
      .getOne();
  }

  async create(dto: CreateUserDto) {
    const exists = await this.repo
      .createQueryBuilder('u')
      .where('LOWER(u.email) = LOWER(:email)', { email: dto.email })
      .getExists();
    if (exists) throw new ConflictException('An account with this email already exists');
    const user = this.repo.create({
      ...dto,
      email: dto.email.toLowerCase(),
      password: await bcrypt.hash(dto.password, 10),
    });
    const saved = await this.repo.save(user);
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateUserDto) {
    const user = await this.findOne(id);
    if (dto.email && dto.email.toLowerCase() !== user.email) {
      const taken = await this.repo.findOne({ where: { email: dto.email.toLowerCase() } });
      if (taken) throw new ConflictException('An account with this email already exists');
      user.email = dto.email.toLowerCase();
    }
    if (dto.name) user.name = dto.name;
    if (dto.role) user.role = dto.role;
    if (dto.password) {
      await this.repo.update(id, { password: await bcrypt.hash(dto.password, 10) });
    }
    await this.repo.update(id, { name: user.name, email: user.email, role: user.role });
    return this.findOne(id);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    await this.repo.remove(user);
    return { deleted: true };
  }
}
