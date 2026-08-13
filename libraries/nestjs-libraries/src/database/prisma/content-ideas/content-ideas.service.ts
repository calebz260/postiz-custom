import { BadRequestException, Injectable } from '@nestjs/common';
import { ContentIdeasRepository } from '@gitroom/nestjs-libraries/database/prisma/content-ideas/content-ideas.repository';
import { CreateContentIdeaDto } from '@gitroom/nestjs-libraries/dtos/content-ideas/create.content-idea.dto';
import { ContentIdeaStatus } from '@prisma/client';

@Injectable()
export class ContentIdeasService {
  constructor(private _contentIdeasRepository: ContentIdeasRepository) {}

  getContentIdeas(
    orgId: string,
    filters: {
      brandId?: string;
      pillarId?: string;
      campaignId?: string;
      status?: ContentIdeaStatus;
    }
  ) {
    return this._contentIdeasRepository.getContentIdeas(orgId, filters);
  }

  getContentIdeaById(orgId: string, id: string) {
    return this._contentIdeasRepository.getContentIdeaById(orgId, id);
  }

  private async assertReferencesOwnedByOrg(
    orgId: string,
    body: CreateContentIdeaDto
  ) {
    if (
      body.brandId &&
      !(await this._contentIdeasRepository.isBrandOwnedByOrg(
        orgId,
        body.brandId
      ))
    ) {
      throw new BadRequestException('Invalid brand');
    }
    if (
      body.pillarId &&
      !(await this._contentIdeasRepository.isPillarOwnedByOrg(
        orgId,
        body.pillarId
      ))
    ) {
      throw new BadRequestException('Invalid content pillar');
    }
    if (
      body.campaignId &&
      !(await this._contentIdeasRepository.isCampaignOwnedByOrg(
        orgId,
        body.campaignId
      ))
    ) {
      throw new BadRequestException('Invalid campaign');
    }
    if (
      body.referenceMediaIds?.length &&
      !(await this._contentIdeasRepository.areMediaOwnedByOrg(
        orgId,
        body.referenceMediaIds
      ))
    ) {
      throw new BadRequestException('Invalid reference media');
    }
  }

  async createContentIdea(
    orgId: string,
    userId: string,
    body: CreateContentIdeaDto
  ) {
    await this.assertReferencesOwnedByOrg(orgId, body);
    return this._contentIdeasRepository.createContentIdea(
      orgId,
      userId,
      body
    );
  }

  async editContentIdea(orgId: string, id: string, body: CreateContentIdeaDto) {
    await this.assertReferencesOwnedByOrg(orgId, body);
    return this._contentIdeasRepository.editContentIdea(orgId, id, body);
  }

  deleteContentIdea(orgId: string, id: string) {
    return this._contentIdeasRepository.deleteContentIdea(orgId, id);
  }

  markConverted(orgId: string, id: string) {
    return this._contentIdeasRepository.markConverted(orgId, id);
  }
}
