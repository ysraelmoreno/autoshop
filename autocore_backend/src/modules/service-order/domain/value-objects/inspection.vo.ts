export interface InspectionData {
  scratches: boolean;
  spareTire: boolean;
  documents: boolean;
  jack: boolean;
  notes?: string;
}

export function validateInspection(
  data: unknown,
): InspectionData | null {
  if (data == null) return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.scratches !== 'boolean' ||
    typeof obj.spareTire !== 'boolean' ||
    typeof obj.documents !== 'boolean' ||
    typeof obj.jack !== 'boolean'
  ) {
    throw new Error('Inspection must have boolean fields: scratches, spareTire, documents, jack');
  }

  return {
    scratches: obj.scratches,
    spareTire: obj.spareTire,
    documents: obj.documents,
    jack: obj.jack,
    notes: typeof obj.notes === 'string' ? obj.notes : undefined,
  };
}
