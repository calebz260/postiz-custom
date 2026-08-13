import { BadRequestException, Injectable } from '@nestjs/common';
import { ContentPillarsRepository } from '@gitroom/nestjs-libraries/database/prisma/content-pillars/content-pillars.repository';
import { CreateContentPillarDto } from '@gitroom/nestjs-libraries/dtos/content-pillars/create.content-pillar.dto';

@Injectable()
export class ContentPillarsService {
  constructor(
    private _contentPillarsRepository: ContentPillarsRepository
  ) {}

  getContentPillars(orgId: string, brandId?: string) {
    return this._contentPillarsRepository.getContentPillars(orgId, brandId);
  }

  private async assertBrandOwnership(orgId: string, brandId?: string) {
    if (
      brandId &&
      !(await this._contentPillarsRepository.isBrandOwnedByOrg(orgId, brandId))
    ) {
      throw new BadRequestException('Invalid brand');
    }
  }

  async createContentPillar(orgId: string, body: CreateContentPillarDto) {
    await this.assertBrandOwnership(orgId, body.brandId);
    return this._contentPillarsRepository.createContentPillar(orgId, body);
  }

  async editContentPillar(orgId: string, id: string, body: CreateContentPillarDto) {
    await this.assertBrandOwnership(orgId, body.brandId);
    return this._contentPillarsRepository.editContentPillar(orgId, id, body);
  }

  deleteContentPillar(orgId: string, id: string) {
    return this._contentPillarsRepository.deleteContentPillar(orgId, id);
  }
}
