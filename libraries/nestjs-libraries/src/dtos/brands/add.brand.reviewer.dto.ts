import { IsDefined, IsString } from 'class-validator';

export class AddBrandReviewerDto {
  @IsDefined()
  @IsString()
  userId: string;
}
