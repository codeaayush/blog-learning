import { Repository } from 'typeorm';
import { Role } from '../../common/enums/role.enum';
import { User } from './entities/user.entity';
export declare class UsersRepository {
    private readonly repo;
    constructor(repo: Repository<User>);
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    create(data: {
        email: string;
        passwordHash: string;
        displayName: string;
        role?: Role;
    }): Promise<User>;
    updateProfile(id: string, data: Partial<Pick<User, 'displayName'>>): Promise<void>;
    incrementTokenVersion(id: string): Promise<void>;
    setRole(id: string, role: Role): Promise<void>;
    findAllPaginated(skip: number, take: number): Promise<[User[], number]>;
}
