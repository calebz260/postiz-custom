import { IsArray, IsDefined, IsIn, IsOptional, IsString } from 'class-validator';
import { ContentIdeaStatus } from '@prisma/client';

const contentIdeaStatuses: ContentIdeaStatus[] = [
  'IDEA',
  'IN_PROGRESS',
  'CONVERTED',
  'ARCHIVED',
];

export class CreateContentIdeaDto {
  @IsDefined()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  brandId?: string;

  @IsOptional()
  @IsString()
  pillarId?: string;

  @IsOptional()
  @IsString()
  campaignId?: string;

  @IsOptional()
  @IsIn(contentIdeaStatuses)
  status?: ContentIdeaStatus;

  // Reference/mood-board assets for this idea, picked from the existing
  // media library — reuses MediaDto's picker, just stores ids.
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  referenceMediaIds?: string[];
}
