import { useCallback, useState } from "react";
import { employeeService } from "../services";
import type { CreateEmployeeDto, EmployeeSummary } from "../types";

export function useCreateEmployee() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (dto: CreateEmployeeDto): Promise<EmployeeSummary | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        return await employeeService.create(dto);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Erro ao cadastrar funcionário";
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
