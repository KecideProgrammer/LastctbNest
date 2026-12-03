import {ConflictException, Injectable, UnauthorizedException} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const emailUser = await this.usersService.findByEmail(dto.email);
    if (emailUser) {
      throw new ConflictException('Этот email уже занят');
    }

    const nameUser = await this.usersService.findByUsername(dto.username);
    if (nameUser) {
      throw new ConflictException('Это имя уже занято');
    }

    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create(dto.email, dto.username, hash);

    return { id: user.id, email: user.email, username: user.username };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const isRightPassword = await bcrypt.compare(dto.password, user.password);
    if (!isRightPassword) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const token = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
    });

    return {
      accessToken: token,
      user: { id: user.id, username: user.username },
    };
  }
}
