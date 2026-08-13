import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { CreateBrandDto } from '@gitroom/nestjs-libraries/dtos/brands/create.brand.dto';

@Injectable()
export class BrandsRepository {
  constructor(
    private _brand: PrismaRepository<'brand'>,
    private _brandReviewer: PrismaRepository<'brandReviewer'>,
    private _userOrg: PrismaRepository<'userOrganization'>,
    private _media: PrismaRepository<'media'>
  ) {}

  // Guards Brand.logoId against cross-org IDOR: without this, a caller could
  // attach another organization's uploaded media as their brand logo (and
  // then have it returned back to them via the `logo: true` include above).
  async isMediaOwnedByOrg(orgId: string, mediaId: string) {
    return !!(await this._media.model.media.findFirst({
      where: { id: mediaId, organizationId: orgId },
      select: { id: true },
    }));
  }

  getBrands(orgId: string) {
    return this._brand.model.brand.findMany({
      where: {
        organizationId: orgId,
        deletedAt: null,
      },
      include: {
        logo: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  getBrandById(orgId: string, id: string) {
    return this._brand.model.brand.findFirst({
      where: {
        id,
        organizationId: orgId,
        deletedAt: null,
      },
      include: {
        logo: true,
      },
    });
  }

  createBrand(orgId: string, body: CreateBrandDto) {
    return this._brand.model.brand.create({
      data: {
        name: body.name,
        description: body.description,
        website: body.website,
        guidelines: body.guidelines,
        approvalsEnabled: !!body.approvalsEnabled,
        organization: {
          connect: {
            id: orgId,
          },
        },
        ...(body.logoId ? { logo: { connect: { id: body.logoId } } } : {}),
      },
    });
  }

  editBrand(orgId: string, id: string, body: CreateBrandDto) {
    return this._brand.model.brand.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        name: body.name,
        description: body.description,
        website: body.website,
        guidelines: body.guidelines,
        approvalsEnabled: !!body.approvalsEnabled,
        ...(body.logoId
          ? { logo: { connect: { id: body.logoId } } }
          : { logo: { disconnect: true } }),
      },
    });
  }

  deleteBrand(orgId: string, id: string) {
    return this._brand.model.brand.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  // Read-only rollup of Post.state for every post under this brand (across
  // all of its campaigns) — reuses the existing state machine, no new
  // pipeline.
  getPublishingStatus(orgId: string, brandId: string) {
    return this._brand.model.brand.findFirst({
      where: {
        id: brandId,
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
            campaignId: true,
            integration: {
              select: { id: true, name: true, providerIdentifier: true },
            },
          },
        },
      },
    });
  }

  // Used by the APPROVALS CASL gate: a plain (non-admin) org member should
  // only reach the approvals endpoints at all if they're assigned as a
  // reviewer on at least one brand — the specific-brand check still happens
  // in PostsService for the actual approve/reject action.
  async isReviewerForAnyBrand(orgId: string, userId: string) {
    return !!(await this._brandReviewer.model.brandReviewer.findFirst({
      where: { userId, brand: { organizationId: orgId } },
      select: { id: true },
    }));
  }

  // Used by PostsService's approve/reject gate for one specific post's
  // brand — plain userIds, not the full reviewer list with user details.
  async getReviewerUserIds(brandId: string) {
    const rows = await this._brandReviewer.model.brandReviewer.findMany({
      where: { brandId },
      select: { userId: true },
    });
    return rows.map((r) => r.userId);
  }

  getReviewers(orgId: string, brandId: string) {
    return this._brandReviewer.model.brandReviewer.findMany({
      where: { brandId, brand: { organizationId: orgId } },
      select: {
        id: true,
        userId: true,
        createdAt: true,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  // Only org members can be assigned — mirrors how team invites are scoped
  // to the inviting organization.
  async isOrgMember(orgId: string, userId: string) {
    return !!(await this._userOrg.model.userOrganization.findFirst({
      where: { userId, organizationId: orgId },
      select: { id: true },
    }));
  }

  async addReviewer(orgId: string, brandId: string, userId: string) {
    const brand = await this._brand.model.brand.findFirst({
      where: { id: brandId, organizationId: orgId, deletedAt: null },
      select: { id: true },
    });
    if (!brand) {
      return null;
    }

    return this._brandReviewer.model.brandReviewer.upsert({
      where: { brandId_userId: { brandId, userId } },
      create: { brandId, userId },
      update: {},
    });
  }

  removeReviewer(orgId: string, brandId: string, userId: string) {
    return this._brandReviewer.model.brandReviewer.deleteMany({
      where: { brandId, userId, brand: { organizationId: orgId } },
    });
  }
}
