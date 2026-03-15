export const ATTACHMENT_TYPES = ['PHOTO', 'DOCUMENT'] as const;
export type AttachmentType = (typeof ATTACHMENT_TYPES)[number];

export interface AttachmentData {
  type: AttachmentType;
  url: string;
  description?: string;
}

export function validateAttachments(
  data: unknown,
): AttachmentData[] | null {
  if (data == null) return null;
  if (!Array.isArray(data)) {
    throw new Error('Attachments must be an array');
  }

  return data.map((item, index) => {
    const obj = item as Record<string, unknown>;
    if (!ATTACHMENT_TYPES.includes(obj.type as AttachmentType)) {
      throw new Error(`Attachment[${index}].type must be PHOTO or DOCUMENT`);
    }
    if (typeof obj.url !== 'string' || obj.url.length === 0) {
      throw new Error(`Attachment[${index}].url is required`);
    }
    return {
      type: obj.type as AttachmentType,
      url: obj.url,
      description: typeof obj.description === 'string' ? obj.description : undefined,
    };
  });
}
