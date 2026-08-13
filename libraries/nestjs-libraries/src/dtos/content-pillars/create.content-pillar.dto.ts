import { IsDefined, IsOptional, IsString } from 'class-validator';

export class CreateContentPillarDto {
  @IsDefined()
  @IsString()
  name: string;

  @IsDefined()
  @IsString()
  color: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  brandId?: string;
}
