import { IsNotEmpty, IsString } from 'class-validator';
import { IsStrongPassword } from '../../../../shared/validation/is-strong-password.decorator';

export class AcceptInviteDto {
  @IsString()
  @IsNotEmpty()
  token!: string;

  @IsString()
  @IsNotEmpty()
  @IsStrongPassword()
  password!: string;
}
