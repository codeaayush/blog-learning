import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role } from '../../common/enums/role.enum';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findById(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return this.sanitize(user);
  }

  /** Full entity — for AuthService only */
  async findEntityByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  async findEntityById(id: string) {
    return this.usersRepository.findById(id);
  }

  async createUser(data: {
    email: string;
    password: string;
    displayName: string;
    role?: Role;
  }) {
    const existing = await this.usersRepository.findByEmail(data.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await this.usersRepository.create({
      email: data.email,
      passwordHash,
      displayName: data.displayName,
      role: data.role,
    });
    return this.sanitize(user);
  }

  async validatePassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  async updateProfile(userId: string, displayName?: string) {
    if (displayName === undefined) return this.findById(userId);
    await this.usersRepository.updateProfile(userId, { displayName });
    return this.findById(userId);
  }

  async bumpTokenVersion(userId: string) {
    await this.usersRepository.incrementTokenVersion(userId);
  }

  sanitize(user: {
    id: string;
    email: string;
    displayName: string;
    role: Role;
    createdAt: Date;
  }) {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  async listUsers(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [rows, total] = await this.usersRepository.findAllPaginated(
      skip,
      limit,
    );
    return {
      data: rows.map((u) => this.sanitize(u)),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async setRole(userId: string, role: Role) {
    await this.usersRepository.setRole(userId, role);
    return this.findById(userId);
  }
}
