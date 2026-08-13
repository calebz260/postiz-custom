import {
  IsDateString,
  IsDefined,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { CampaignStatus } from '@prisma/client';

const campaignStatuses: CampaignStatus[] = [
  'PLANNING',
  'ACTIVE',
  'COMPLETED',
  'ARCHIVED',
];

export class CreateCampaignDto {
  @IsDefined()
  @IsString()
  name: string;

  @IsDefined()
  @IsString()
  @IsNotEmpty()
  brandId: string;

  @IsOptional()
  @IsString()
  goal?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsIn(campaignStatuses)
  status?: CampaignStatus;
}
