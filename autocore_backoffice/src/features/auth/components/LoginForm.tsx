import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { useLogin } from "../hooks/useLogin";
import type { LoginDto } from "../types/auth.types";

export function LoginForm() {
  const navigate = useNavigate();
  const { handleLogin, isLoading, error } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginDto>();

  async function onSubmit(data: LoginDto) {
    try {
      await handleLogin(data);
      navigate("/", { replace: true });
    } catch {
      // error handled in useLogin
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            Credenciais inválidas. Verifique seu e-mail e senha.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          placeholder="admin@autocore.com"
          autoComplete="email"
          disabled={isLoading}
          {...register("email", {
            required: "E-mail é obrigatório",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "E-mail inválido",
            },
          })}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          type="password"
          placeholder="Sua senha"
          autoComplete="current-password"
          disabled={isLoading}
          {...register("password", {
            required: "Senha é obrigatória",
            minLength: { value: 6, message: "Mínimo de 6 caracteres" },
          })}
        />
        {errors.password && (
          <p className="text-sm text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
