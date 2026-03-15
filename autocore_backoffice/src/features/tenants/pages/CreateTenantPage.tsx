import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { TenantForm } from "../components/TenantForm";
import { useCreateTenant } from "../hooks/useCreateTenant";
import type { CreateTenantDto } from "../types/tenant.types";

export function CreateTenantPage() {
  const navigate = useNavigate();
  const { create, isSubmitting, error } = useCreateTenant();

  async function handleSubmit(dto: CreateTenantDto) {
    await create(dto);
    navigate("/tenants");
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/tenants")}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Novo tenant
          </h1>
          <p className="text-muted-foreground">
            Cadastre uma nova oficina na plataforma
          </p>
        </div>
      </div>

      <TenantForm
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        error={error}
      />
    </div>
  );
}
