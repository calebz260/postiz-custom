import { BadRequestException, Injectable } from '@nestjs/common';
import { CampaignsRepository } from '@gitroom/nestjs-libraries/database/prisma/campaigns/campaigns.repository';
import { CreateCampaignDto } from '@gitroom/nestjs-libraries/dtos/campaigns/create.campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(private _campaignsRepository: CampaignsRepository) {}

  getCampaigns(orgId: string, brandId?: string) {
    return this._campaignsRepository.getCampaigns(orgId, brandId);
  }

  getCampaignById(orgId: string, id: string) {
    return this._campaignsRepository.getCampaignById(orgId, id);
  }

  private async assertBrandOwnership(orgId: string, brandId: string) {
    if (!(await this._campaignsRepository.isBrandOwnedByOrg(orgId, brandId))) {
      throw new BadRequestException('Invalid brand');
    }
  }

  async createCampaign(orgId: string, body: CreateCampaignDto) {
    await this.assertBrandOwnership(orgId, body.brandId);
    return this._campaignsRepository.createCampaign(orgId, body);
  }

  async editCampaign(orgId: string, id: string, body: CreateCampaignDto) {
    await this.assertBrandOwnership(orgId, body.brandId);
    return this._campaignsRepository.editCampaign(orgId, id, body);
  }

  deleteCampaign(orgId: string, id: string) {
    return this._campaignsRepository.deleteCampaign(orgId, id);
  }

  async getPublishingStatus(orgId: string, campaignId: string) {
    const campaign = await this._campaignsRepository.getPublishingStatus(
      orgId,
      campaignId
    );
    if (!campaign) {
      return null;
    }

    const summary = campaign.posts.reduce(
      (all, post) => {
        all[post.state] = (all[post.state] || 0) + 1;
        return all;
      },
      {} as Record<string, number>
    );

    return {
      id: campaign.id,
      name: campaign.name,
      summary,
      posts: campaign.posts,
    };
  }
}
