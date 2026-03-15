import { useCallback, useState } from "react";
import { departmentService } from "../services";
import type { CreateDepartmentDto, DepartmentSummary } from "../types";

export function useCreateDepartment() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (dto: CreateDepartmentDto): Promise<DepartmentSummary | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        return await departmentService.create(dto);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Erro ao criar departamento";
        setError(msg);
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  return { submit, isSubmitting, error };
}
