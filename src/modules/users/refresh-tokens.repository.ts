import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import {
  IRefreshToken,
  IRefreshTokenCreateInput,
  IRefreshTokensRepository,
} from '../../common/interfaces';
import { RefreshToken } from './entities/refresh-token.entity';

@Injectable()
export class RefreshTokensRepository implements IRefreshTokensRepository {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly repo: Repository<RefreshToken>,
  ) { }

  async create(data: IRefreshTokenCreateInput): Promise<IRefreshToken> {
    const row = this.repo.create(data);
    return this.repo.save(row);
  }

  async findById(id: string): Promise<IRefreshToken | null> {
    return this.repo.findOne({ where: { id } });
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.repo.delete({ userId });
  }

  async deleteById(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  async deleteExpired(): Promise<void> {
    await this.repo.delete({ expiresAt: LessThan(new Date()) });
  }

  async findValidByUserAndHash(
    userId: string,
    tokenHash: string,
  ): Promise<IRefreshToken | null> {
    return this.repo.findOne({
      where: { userId, tokenHash },
    });
  }

  async findByTokenHash(tokenHash: string): Promise<IRefreshToken | null> {
    return this.repo.findOne({ where: { tokenHash } });
  }
}
