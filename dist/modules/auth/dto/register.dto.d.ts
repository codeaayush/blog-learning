import { Role } from '../../../common/enums/role.enum';
export declare class RegisterDto {
    email: string;
    password: string;
    displayName: string;
    role?: Role;
}
