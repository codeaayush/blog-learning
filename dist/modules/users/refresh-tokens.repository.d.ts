import { Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity';
export declare class RefreshTokensRepository {
    private readonly repo;
    constructor(repo: Repository<RefreshToken>);
    create(data: {
        userId: string;
        tokenHash: string;
        expiresAt: Date;
    }): Promise<RefreshToken>;
    findById(id: string): Promise<RefreshToken | null>;
    deleteByUserId(userId: string): Promise<void>;
    deleteById(id: string): Promise<void>;
    deleteExpired(): Promise<void>;
    findValidByUserAndHash(userId: string, tokenHash: string): Promise<RefreshToken | null>;
    findByTokenHash(tokenHash: string): Promise<RefreshToken | null>;
}
