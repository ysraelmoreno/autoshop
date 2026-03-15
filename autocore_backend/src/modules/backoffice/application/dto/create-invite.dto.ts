import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateInviteDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsOptional()
  @IsString()
  roleName?: string;
}
