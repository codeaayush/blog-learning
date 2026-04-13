import { Role } from '../../common/enums/role.enum';
import { UsersRepository } from './users.repository';
export declare class UsersService {
    private readonly usersRepository;
    constructor(usersRepository: UsersRepository);
    findById(id: string): Promise<{
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }>;
    findEntityByEmail(email: string): Promise<import("./entities/user.entity").User | null>;
    findEntityById(id: string): Promise<import("./entities/user.entity").User | null>;
    createUser(data: {
        email: string;
        password: string;
        displayName: string;
        role?: Role;
    }): Promise<{
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }>;
    validatePassword(plain: string, hash: string): Promise<boolean>;
    updateProfile(userId: string, displayName?: string): Promise<{
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }>;
    bumpTokenVersion(userId: string): Promise<void>;
    sanitize(user: {
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }): {
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    };
    listUsers(page: number, limit: number): Promise<{
        data: {
            id: string;
            email: string;
            displayName: string;
            role: Role;
            createdAt: Date;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    setRole(userId: string, role: Role): Promise<{
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }>;
}
