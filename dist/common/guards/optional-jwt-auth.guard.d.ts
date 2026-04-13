import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '../../modules/users/users.repository';
export declare class OptionalJwtAuthGuard implements CanActivate {
    private readonly jwtService;
    private readonly config;
    private readonly usersRepository;
    constructor(jwtService: JwtService, config: ConfigService, usersRepository: UsersRepository);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
