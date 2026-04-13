import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Role } from '../../../common/enums/role.enum';

export class RegisterDto {
  @ApiProperty({ example: 'reader@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 8, example: 'password12' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @ApiProperty({ example: 'Alex Reader' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  displayName: string;

  // TODO: [CODE REVIEW] Remove this field - exposing role in API creates confusion; it's ignored anyway
  @ApiPropertyOptional({
    enum: Role,
    description: 'Ignored for public register',
  })
  @IsOptional()
  role?: Role;
}
