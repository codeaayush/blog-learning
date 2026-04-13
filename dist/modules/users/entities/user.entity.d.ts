import { Role } from '../../../common/enums/role.enum';
import { RefreshToken } from './refresh-token.entity';
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    displayName: string;
    role: Role;
    tokenVersion: number;
    refreshTokens: RefreshToken[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
