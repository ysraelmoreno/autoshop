import { useNavigate } from "react-router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";
import { Skeleton } from "../../../components/ui/skeleton";
import type { Tenant } from "../types/tenant.types";

interface TenantsTableProps {
  tenants: Tenant[];
  isLoading: boolean;
}

export function TenantsTable({ tenants, isLoading }: TenantsTableProps) {
  const navigate = useNavigate();
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (tenants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          Nenhum tenant cadastrado
        </p>
        <p className="text-sm text-muted-foreground">
          Crie o primeiro tenant para começar
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome fantasia</TableHead>
          <TableHead>Razão social</TableHead>
          <TableHead>Documento</TableHead>
          <TableHead>Features</TableHead>
          <TableHead>Criado em</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tenants.map((tenant) => (
          <TableRow
            key={tenant.id}
            className="cursor-pointer"
            onClick={() => navigate(`/tenants/${tenant.id}`)}
          >
            <TableCell className="font-medium">{tenant.tradeName}</TableCell>
            <TableCell>{tenant.legalName}</TableCell>
            <TableCell className="font-mono text-sm">
              {tenant.taxId}
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {tenant.enabledFeatures.slice(0, 3).map((f) => (
                  <Badge key={f} variant="secondary" className="text-xs">
                    {f}
                  </Badge>
                ))}
                {tenant.enabledFeatures.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{tenant.enabledFeatures.length - 3}
                  </Badge>
                )}
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {new Date(tenant.createdAt).toLocaleDateString("pt-BR")}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
