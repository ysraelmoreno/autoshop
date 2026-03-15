import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { IsStrongPassword } from '../../../../shared/validation/is-strong-password.decorator';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @IsStrongPassword()
  password!: string;

  @IsString()
  @IsNotEmpty()
  tenantId!: string;

  /** Use roleId if you already have it. */
  @IsOptional()
  @IsString()
  roleId?: string;

  /** Alternative: pass the role name (ADMIN, MANAGER, STAFF). Auto-creates if missing. */
  @IsOptional()
  @IsString()
  roleName?: string;

  /** Optional; null = tenant-wide user (e.g. admin). */
  @IsOptional()
  @IsString()
  branchId?: string | null;

  /** Optional; null = all departments (e.g. admin). */
  @IsOptional()
  @IsString()
  departmentId?: string | null;
}
