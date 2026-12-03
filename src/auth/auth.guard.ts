import {CanActivate, ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const header = request.headers.authorization;

    if (!header) {
      throw new UnauthorizedException('Нужно войти в аккаунт');
    }

    const token = header.split(' ')[1];

    try {
      request.user = await this.jwtService.verifyAsync(token);
    } catch (error) {
      throw new UnauthorizedException('Неверный токен');
    }

    return true;
  }
}
