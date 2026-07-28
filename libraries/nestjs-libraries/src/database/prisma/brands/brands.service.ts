import { Injectable } from '@nestjs/common';
import { BrandsRepository } from '@gitroom/nestjs-libraries/database/prisma/brands/brands.repository';
import { CreateBrandDto, UpdateBrandDto } from '@gitroom/nestjs-libraries/dtos/brands/brands.dto';

@Injectable()
export class BrandsService {
  constructor(private _brandsRepository: BrandsRepository) {}

  getBrands(ownerId: string) {
    return this._brandsRepository.getBrands(ownerId);
  }

  getBrandById(ownerId: string, id: string) {
    return this._brandsRepository.getBrandById(ownerId, id);
  }

  createBrand(ownerId: string, body: CreateBrandDto) {
    return this._brandsRepository.createBrand(ownerId, body);
  }

  updateBrand(ownerId: string, body: UpdateBrandDto) {
    return this._brandsRepository.updateBrand(ownerId, body);
  }

  deleteBrand(ownerId: string, id: string) {
    return this._brandsRepository.deleteBrand(ownerId, id);
  }
}
