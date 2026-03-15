import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  document!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsIn(['PF', 'PJ'])
  @IsNotEmpty()
  type!: 'PF' | 'PJ';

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
