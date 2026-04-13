import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UsersService } from '../users/users.service';
import { UsersRepository } from '../users/users.repository';
import { RefreshTokensRepository } from '../users/refresh-tokens.repository';
export declare class AuthService {
    private readonly usersService;
    private readonly usersRepository;
    private readonly refreshTokensRepository;
    private readonly jwtService;
    private readonly config;
    private readonly eventEmitter;
    constructor(usersService: UsersService, usersRepository: UsersRepository, refreshTokensRepository: RefreshTokensRepository, jwtService: JwtService, config: ConfigService, eventEmitter: EventEmitter2);
    register(dto: {
        email: string;
        password: string;
        displayName: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    refresh(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
    }>;
    logout(userId: string): Promise<void>;
    private issueTokens;
}
