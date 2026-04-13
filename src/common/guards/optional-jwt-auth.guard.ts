import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ExtractJwt } from 'passport-jwt';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';
import { UsersRepository } from '../../modules/users/users.repository';

/**
 * Attaches `user` when a valid Bearer token is present; otherwise continues unauthenticated.
 */
@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly usersRepository: UsersRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<{
      headers?: { authorization?: string };
      user?: JwtPayload;
    }>();
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    if (!token) {
      return true;
    }
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });
      const user = await this.usersRepository.findById(payload.sub);
      if (user && user.tokenVersion === payload.tokenVersion) {
        req.user = {
          sub: payload.sub,
          email: payload.email,
          role: payload.role,
          tokenVersion: payload.tokenVersion,
        };
      }
    } catch {
      /* optional auth */
    }
    return true;
  }
}
