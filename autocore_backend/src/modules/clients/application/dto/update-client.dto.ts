import { IsEmail, IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateClientDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn(['PF', 'PJ'])
  type?: 'PF' | 'PJ';

  @IsOptional()
  @IsString()
  tradeName?: string | null;

  @IsOptional()
  @IsEmail()
  email?: string | null;

  @IsOptional()
  @IsString()
  phone?: string | null;
}
