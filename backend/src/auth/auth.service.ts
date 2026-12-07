import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { User, UserRole } from '../users/user.entity';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const user = await this.users.create({ ...dto, role: UserRole.CUSTOMER });
    return this.issue(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailWithPassword(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return this.issue(user);
  }

  private issue(user: User) {
    const { password, ...safe } = user as User & { password?: string };
    return {
      token: this.jwt.sign({ sub: user.id, email: user.email, role: user.role }),
      user: safe,
    };
  }
}
