import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'crypto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Role } from '../../common/enums/role.enum';
import {
  IAuthService,
  IAuthTokens,
  IRegisterInput,
  JwtPayload,
} from '../../common/interfaces';
import { UsersService } from '../users/users.service';
import { UsersRepository } from '../users/users.repository';
import { RefreshTokensRepository } from '../users/refresh-tokens.repository';
import { UserRegisteredEvent } from './events/user-registered.event';

@Injectable()
export class AuthService implements IAuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly usersRepository: UsersRepository,
    private readonly refreshTokensRepository: RefreshTokensRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) { }

  // TODO: [CODE REVIEW] Remove redundant try-catch block - it catches and rethrows all exceptions without any transformation
  async register(dto: IRegisterInput): Promise<IAuthTokens> {
    try {
      const user = await this.usersService.createUser({
        ...dto,
        role: Role.Reader,
      });
      // TODO: [CODE REVIEW] Wrap event emission in try-catch to prevent registration failure if event handler throws
      this.eventEmitter.emit(
        'user.registered',
        new UserRegisteredEvent(user.id, user.email),
      );
      return this.issueTokens(user.id, user.email, Role.Reader, 0);
    } catch (e) {
      if (e instanceof ConflictException) throw e;
      throw e;
    }
  }

  async login(email: string, password: string): Promise<IAuthTokens> {
    const user = await this.usersService.findEntityByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const ok = await this.usersService.validatePassword(
      password,
      user.passwordHash,
    );
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.issueTokens(user.id, user.email, user.role, user.tokenVersion);
  }

  async refresh(refreshToken: string): Promise<IAuthTokens> {
    const hash = hashOpaque(refreshToken);
    const row = await this.refreshTokensRepository.findByTokenHash(hash);
    if (!row || row.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const user = await this.usersRepository.findById(row.userId);
    if (!user) throw new UnauthorizedException();
    await this.refreshTokensRepository.deleteById(row.id);
    return this.issueTokens(user.id, user.email, user.role, user.tokenVersion);
  }

  async logout(userId: string): Promise<void> {
    await this.refreshTokensRepository.deleteByUserId(userId);
    await this.usersService.bumpTokenVersion(userId);
  }

  private async issueTokens(
    userId: string,
    email: string,
    role: Role,
    tokenVersion: number,
  ): Promise<IAuthTokens> {
    const payload: JwtPayload = {
      sub: userId,
      email,
      role,
      tokenVersion,
    };
    const accessToken = this.jwtService.sign(payload);

    const rawRefresh = randomBytes(48).toString('base64url');
    const tokenHash = hashOpaque(rawRefresh);
    const refreshDays =
      Number(this.config.get('JWT_REFRESH_EXPIRES_DAYS')) || 7;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + refreshDays);

    await this.refreshTokensRepository.create({
      userId,
      tokenHash,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken: rawRefresh,
      expiresIn: this.config.get<number>('JWT_ACCESS_EXPIRES_SEC') ?? 900,
    };
  }
}

function hashOpaque(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}
