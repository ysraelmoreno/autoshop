import { IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateInventoryItemDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsInt()
  adjustAvailable?: number;
}
