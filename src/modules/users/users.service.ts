import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role } from '../../common/enums/role.enum';
import {
  IPaginatedResponse,
  IUser,
  IUserPublic,
  IUsersService,
} from '../../common/interfaces';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService implements IUsersService {
  constructor(private readonly usersRepository: UsersRepository) { }

  async findById(id: string): Promise<IUserPublic> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return this.sanitize(user);
  }

  /** Full entity — for AuthService only */
  async findEntityByEmail(email: string): Promise<IUser | null> {
    return this.usersRepository.findByEmail(email);
  }

  async findEntityById(id: string): Promise<IUser | null> {
    return this.usersRepository.findById(id);
  }

  async createUser(data: {
    email: string;
    password: string;
    displayName: string;
    role?: Role;
  }): Promise<IUserPublic> {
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

  async updateProfile(userId: string, displayName?: string): Promise<IUserPublic> {
    if (displayName === undefined) return this.findById(userId);
    await this.usersRepository.updateProfile(userId, { displayName });
    return this.findById(userId);
  }

  async bumpTokenVersion(userId: string): Promise<void> {
    await this.usersRepository.incrementTokenVersion(userId);
  }

  private sanitize(user: IUser): IUserPublic {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  async listUsers(page: number, limit: number): Promise<IPaginatedResponse<IUserPublic>> {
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

  async setRole(userId: string, role: Role): Promise<IUserPublic> {
    await this.usersRepository.setRole(userId, role);
    return this.findById(userId);
  }
}
