import { api } from "../../../lib/api";
import type { LoginDto, LoginResponse } from "../types/auth.types";

export const authService = {
  login: (dto: LoginDto) =>
    api.post<LoginResponse>("/backoffice/login", dto),
};
