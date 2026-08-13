import { BadRequestException, Injectable } from '@nestjs/common';
import { BrandsRepository } from '@gitroom/nestjs-libraries/database/prisma/brands/brands.repository';
import { CreateBrandDto } from '@gitroom/nestjs-libraries/dtos/brands/create.brand.dto';

@Injectable()
export class BrandsService {
  constructor(private _brandsRepository: BrandsRepository) {}

  getBrands(orgId: string) {
    return this._brandsRepository.getBrands(orgId);
  }

  getBrandById(orgId: string, id: string) {
    return this._brandsRepository.getBrandById(orgId, id);
  }

  async createBrand(orgId: string, body: CreateBrandDto) {
    if (
      body.logoId &&
      !(await this._brandsRepository.isMediaOwnedByOrg(orgId, body.logoId))
    ) {
      throw new BadRequestException('Invalid logo');
    }
    return this._brandsRepository.createBrand(orgId, body);
  }

  async editBrand(orgId: string, id: string, body: CreateBrandDto) {
    if (
      body.logoId &&
      !(await this._brandsRepository.isMediaOwnedByOrg(orgId, body.logoId))
    ) {
      throw new BadRequestException('Invalid logo');
    }
    return this._brandsRepository.editBrand(orgId, id, body);
  }

  deleteBrand(orgId: string, id: string) {
    return this._brandsRepository.deleteBrand(orgId, id);
  }

  async getPublishingStatus(orgId: string, brandId: string) {
    const brand = await this._brandsRepository.getPublishingStatus(
      orgId,
      brandId
    );
    if (!brand) {
      return null;
    }

    const summary = brand.posts.reduce(
      (all, post) => {
        all[post.state] = (all[post.state] || 0) + 1;
        return all;
      },
      {} as Record<string, number>
    );

    return {
      id: brand.id,
      name: brand.name,
      summary,
      posts: brand.posts,
    };
  }

  getReviewerUserIds(brandId: string) {
    return this._brandsRepository.getReviewerUserIds(brandId);
  }

  isReviewerForAnyBrand(orgId: string, userId: string) {
    return this._brandsRepository.isReviewerForAnyBrand(orgId, userId);
  }

  getReviewers(orgId: string, brandId: string) {
    return this._brandsRepository.getReviewers(orgId, brandId);
  }

  async addReviewer(orgId: string, brandId: string, userId: string) {
    if (!(await this._brandsRepository.isOrgMember(orgId, userId))) {
      throw new BadRequestException(
        'That user is not a member of this organization'
      );
    }

    const reviewer = await this._brandsRepository.addReviewer(
      orgId,
      brandId,
      userId
    );
    if (!reviewer) {
      throw new BadRequestException('Brand not found');
    }

    return reviewer;
  }

  removeReviewer(orgId: string, brandId: string, userId: string) {
    return this._brandsRepository.removeReviewer(orgId, brandId, userId);
  }
}
