import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { CreateContentPillarDto } from '@gitroom/nestjs-libraries/dtos/content-pillars/create.content-pillar.dto';

@Injectable()
export class ContentPillarsRepository {
  constructor(
    private _contentPillar: PrismaRepository<'contentPillar'>,
    private _brand: PrismaRepository<'brand'>
  ) {}

  // Guards ContentPillar.brandId against cross-org IDOR.
  async isBrandOwnedByOrg(orgId: string, brandId: string) {
    return !!(await this._brand.model.brand.findFirst({
      where: { id: brandId, organizationId: orgId, deletedAt: null },
      select: { id: true },
    }));
  }

  getContentPillars(orgId: string, brandId?: string) {
    return this._contentPillar.model.contentPillar.findMany({
      where: {
        organizationId: orgId,
        deletedAt: null,
        ...(brandId ? { brandId } : {}),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  createContentPillar(orgId: string, body: CreateContentPillarDto) {
    return this._contentPillar.model.contentPillar.create({
      data: {
        name: body.name,
        color: body.color,
        description: body.description,
        organization: {
          connect: {
            id: orgId,
          },
        },
        ...(body.brandId
          ? { brand: { connect: { id: body.brandId } } }
          : {}),
      },
    });
  }

  editContentPillar(
    orgId: string,
    id: string,
    body: CreateContentPillarDto
  ) {
    return this._contentPillar.model.contentPillar.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        name: body.name,
        color: body.color,
        description: body.description,
        ...(body.brandId
          ? { brand: { connect: { id: body.brandId } } }
          : { brand: { disconnect: true } }),
      },
    });
  }

  deleteContentPillar(orgId: string, id: string) {
    return this._contentPillar.model.contentPillar.update({
      where: {
        id,
        organizationId: orgId,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
