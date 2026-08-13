import {
  IsBoolean,
  IsDefined,
  IsOptional,
  IsString,
  IsUrl,
  ValidateIf,
} from 'class-validator';

export class CreateBrandDto {
  @IsDefined()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @ValidateIf((o) => !!o.website)
  @IsUrl()
  website?: string;

  @IsOptional()
  @IsString()
  logoId?: string;

  @IsOptional()
  @IsString()
  guidelines?: string;

  // When true, drafts under this brand must be reviewed and approved by an
  // admin before they can be scheduled or published.
  @IsOptional()
  @IsBoolean()
  approvalsEnabled?: boolean;
}
