import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { CreateBrandDto, UpdateBrandDto } from '@gitroom/nestjs-libraries/dtos/brands/brands.dto';

@Injectable()
export class BrandsRepository {
  constructor(private _brands: PrismaRepository<'brand'>) {}

  getBrands(ownerId: string) {
    return this._brands.model.brand.findMany({
      where: {
        ownerId,
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  getBrandById(ownerId: string, id: string) {
    return this._brands.model.brand.findFirst({
      where: {
        id,
        ownerId,
        deletedAt: null,
      },
    });
  }

  createBrand(ownerId: string, body: CreateBrandDto) {
    return this._brands.model.brand.create({
      data: {
        name: body.name,
        logoUrl: body.logoUrl,
        description: body.description,
        colors: body.colors,
        ownerId,
      },
    });
  }

  updateBrand(ownerId: string, body: UpdateBrandDto) {
    return this._brands.model.brand.update({
      where: {
        id: body.id,
        ownerId,
      },
      data: {
        name: body.name,
        logoUrl: body.logoUrl,
        description: body.description,
        colors: body.colors,
      },
    });
  }

  deleteBrand(ownerId: string, id: string) {
    return this._brands.model.brand.update({
      where: {
        id,
        ownerId,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
