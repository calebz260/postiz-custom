import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { CreateContentIdeaDto } from '@gitroom/nestjs-libraries/dtos/content-ideas/create.content-idea.dto';
import { ContentIdeaStatus } from '@prisma/client';

@Injectable()
export class ContentIdeasRepository {
  constructor(
    private _contentIdea: PrismaRepository<'contentIdea'>,
    private _brand: PrismaRepository<'brand'>,
    private _contentPillar: PrismaRepository<'contentPillar'>,
    private _campaign: PrismaRepository<'campaign'>,
    private _media: PrismaRepository<'media'>
  ) {}

  // Guards ContentIdea.brandId / pillarId / campaignId / referenceMediaIds
  // against cross-org IDOR — every one of these is an id the client controls
  // directly, and each is echoed back via the `include` in getContentIdeas.
  async isBrandOwnedByOrg(orgId: string, brandId: string) {
    return !!(await this._brand.model.brand.findFirst({
      where: { id: brandId, organizationId: orgId, deletedAt: null },
      select: { id: true },
    }));
  }

  async isPillarOwnedByOrg(orgId: string, pillarId: string) {
    return !!(await this._contentPillar.model.contentPillar.findFirst({
      where: { id: pillarId, organizationId: orgId, deletedAt: null },
      select: { id: true },
    }));
  }

  async isCampaignOwnedByOrg(orgId: string, campaignId: string) {
    return !!(await this._campaign.model.campaign.findFirst({
      where: { id: campaignId, organizationId: orgId, deletedAt: null },
      select: { id: true },
    }));
  }

  async areMediaOwnedByOrg(orgId: string, mediaIds: string[]) {
    if (!mediaIds.length) {
      return true;
    }
    const count = await this._media.model.media.count({
      where: { id: { in: mediaIds }, organizationId: orgId },
    });
    return count === mediaIds.length;
  }

  getContentIdeas(
    orgId: string,
    filters: {
      brandId?: string;
      pillarId?: string;
      campaignId?: string;
      status?: ContentIdeaStatus;
    }
  ) {
    return this._contentIdea.model.contentIdea.findMany({
      where: {
        organizationId: orgId,
        deletedAt: null,
        ...(filters.brandId ? { brandId: filters.brandId } : {}),
        ...(filters.pillarId ? { pillarId: filters.pillarId } : {}),
        ...(filters.campaignId ? { campaignId: filters.campaignId } : {}),
        ...(filters.status ? { status: filters.status } : {}),
      },
      include: {
        brand: true,
        pillar: true,
        campaign: true,
        referenceMedia: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  getContentIdeaById(orgId: string, id: string) {
    return this._contentIdea.model.contentIdea.findFirst({
      where: {
        id,
        organizationId: orgId,
        deletedAt: null,
      },
      include: {
        referenceMedia: true,
      },
    });
  }

  createContentIdea(
    orgId: string,
    userId: string,
    body: CreateContentIdeaDto
  ) {
    return this._contentIdea.model.contentIdea.create({
      data: {
        title: body.title,
        description: body.description,
        status: body.status || 'IDEA',
        createdBy: userId,
        organization: {
          connect: {
            id: orgId,
          },
        },
        ...(body.brandId
          ? { brand: { connect: { id: body.brandId } } }
          : {}),
        ...(body.pillarId
          ? { pillar: { connect: { id: body.pillarId } } }
          : {}),
        ...(body.campaignId
          ? { campaign: { connect: { id: body.campaignId } } }
          : {}),
        ...(body.referenceMediaIds?.length
          ? {
              referenceMedia: {
                connect: body.referenceMediaIds.map((id) => ({ id })),
              },
            }
          : {}),
      },
    });
  }

  editContentIdea(orgId: string, id: string, body: CreateContentIdeaDto) {
    return this._contentIdea.model.contentIdea.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        title: body.title,
        description: body.description,
        ...(body.status ? { status: body.status } : {}),
        ...(body.brandId
          ? { brand: { connect: { id: body.brandId } } }
          : { brand: { disconnect: true } }),
        ...(body.pillarId
          ? { pillar: { connect: { id: body.pillarId } } }
          : { pillar: { disconnect: true } }),
        ...(body.campaignId
          ? { campaign: { connect: { id: body.campaignId } } }
          : { campaign: { disconnect: true } }),
        // Reference assets are fully replaced on edit — `set` clears any
        // media not in the new list instead of only ever adding more.
        referenceMedia: {
          set: (body.referenceMediaIds || []).map((id) => ({ id })),
        },
      },
    });
  }

  deleteContentIdea(orgId: string, id: string) {
    return this._contentIdea.model.contentIdea.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  // Used by PostsService once a draft has actually been created from this
  // idea — best-effort, org-scoped so it can never touch another org's idea.
  markConverted(orgId: string, id: string) {
    return this._contentIdea.model.contentIdea.updateMany({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        status: 'CONVERTED',
      },
    });
  }
}
