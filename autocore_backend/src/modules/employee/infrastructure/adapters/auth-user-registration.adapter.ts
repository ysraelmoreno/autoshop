import { Inject, Injectable } from '@nestjs/common';
import { REGISTER_USE_CASE } from '../../../auth/application/constants';
import type { IRegisterUseCase } from '../../../auth/application/ports/in/register.usecase.port';
import { RegisterDto } from '../../../auth/application/dto/register.dto';
import type { IUserRegistrationPort } from '../../application/ports/out/user-registration.port';

@Injectable()
export class AuthUserRegistrationAdapter implements IUserRegistrationPort {
  constructor(
    @Inject(REGISTER_USE_CASE)
    private readonly registerUseCase: IRegisterUseCase,
  ) {}

  async registerUser(
    email: string,
    password: string,
    tenantId: string,
    branchId?: string | null,
    departmentId?: string | null,
  ) {
    const dto = new RegisterDto();
    dto.email = email;
    dto.password = password;
    dto.tenantId = tenantId;
    dto.branchId = branchId;
    dto.departmentId = departmentId;
    return this.registerUseCase.execute(dto);
  }
}
