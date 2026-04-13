import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../common/enums/role.enum';
import {
  IUser,
  IUserCreateInput,
  IUsersRepository,
} from '../../common/interfaces';
import { User } from './entities/user.entity';

@Injectable()
export class UsersRepository implements IUsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) { }

  async findById(id: string): Promise<IUser | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return this.repo.findOne({ where: { email: email.toLowerCase() } });
  }

  async create(data: IUserCreateInput): Promise<IUser> {
    const user = this.repo.create({
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      displayName: data.displayName,
      role: data.role ?? Role.Reader,
    });
    return this.repo.save(user);
  }

  async updateProfile(
    id: string,
    data: Partial<Pick<User, 'displayName'>>,
  ): Promise<void> {
    await this.repo.update({ id }, data);
  }

  async incrementTokenVersion(id: string): Promise<void> {
    await this.repo.increment({ id }, 'tokenVersion', 1);
  }

  async setRole(id: string, role: Role): Promise<void> {
    await this.repo.update({ id }, { role });
  }

  async findAllPaginated(
    skip: number,
    take: number,
  ): Promise<[IUser[], number]> {
    return this.repo.findAndCount({
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }
}
