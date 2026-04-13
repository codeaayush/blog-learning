import { Role } from '../../common/enums/role.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { SetRoleDto } from './dto/set-role.dto';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    me(user: JwtPayload): Promise<{
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }>;
    updateMe(user: JwtPayload, dto: UpdateProfileDto): Promise<{
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }>;
    list(page?: string, limit?: string): Promise<{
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
    setRole(id: string, dto: SetRoleDto): Promise<{
        id: string;
        email: string;
        displayName: string;
        role: Role;
        createdAt: Date;
    }>;
}
