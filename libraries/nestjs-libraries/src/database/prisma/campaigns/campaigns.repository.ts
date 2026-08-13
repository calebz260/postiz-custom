import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { CreateCampaignDto } from '@gitroom/nestjs-libraries/dtos/campaigns/create.campaign.dto';

@Injectable()
export class CampaignsRepository {
  constructor(
    private _campaign: PrismaRepository<'campaign'>,
    private _brand: PrismaRepository<'brand'>
  ) {}

  // Guards Campaign.brandId against cross-org IDOR — without this, a caller
  // could link their campaign to another organization's brand and have that
  // brand's id/name returned back to them via the `brand` include above.
  async isBrandOwnedByOrg(orgId: string, brandId: string) {
    return !!(await this._brand.model.brand.findFirst({
      where: { id: brandId, organizationId: orgId, deletedAt: null },
      select: { id: true },
    }));
  }

  getCampaigns(orgId: string, brandId?: string) {
    return this._campaign.model.campaign.findMany({
      where: {
        organizationId: orgId,
        deletedAt: null,
        ...(brandId ? { brandId } : {}),
      },
      include: {
        brand: {
          select: { id: true, name: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  getCampaignById(orgId: string, id: string) {
    return this._campaign.model.campaign.findFirst({
      where: {
        id,
        organizationId: orgId,
        deletedAt: null,
      },
      include: {
        brand: {
          select: { id: true, name: true },
        },
      },
    });
  }

  createCampaign(orgId: string, body: CreateCampaignDto) {
    return this._campaign.model.campaign.create({
      data: {
        name: body.name,
        goal: body.goal,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        status: body.status || 'PLANNING',
        organization: {
          connect: { id: orgId },
        },
        brand: {
          connect: { id: body.brandId },
        },
      },
    });
  }

  editCampaign(orgId: string, id: string, body: CreateCampaignDto) {
    return this._campaign.model.campaign.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        name: body.name,
        goal: body.goal,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        ...(body.status ? { status: body.status } : {}),
        brand: {
          connect: { id: body.brandId },
        },
      },
    });
  }

  deleteCampaign(orgId: string, id: string) {
    return this._campaign.model.campaign.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  // Read-only rollup of Post.state (+ error) for a campaign — reuses the
  // existing state machine, no new pipeline.
  getPublishingStatus(orgId: string, campaignId: string) {
    return this._campaign.model.campaign.findFirst({
      where: {
        id: campaignId,
        organizationId: orgId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        posts: {
          where: { deletedAt: null },
          select: {
            id: true,
            state: true,
            error: true,
            publishDate: true,
            integration: {
              select: { id: true, name: true, providerIdentifier: true },
            },
          },
        },
      },
    });
  }
}
