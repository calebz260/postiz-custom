import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';
import { ApiTags } from '@nestjs/swagger';
import { BrandsService } from '@gitroom/nestjs-libraries/database/prisma/brands/brands.service';
import {
  CreateBrandDto,
  UpdateBrandDto,
} from '@gitroom/nestjs-libraries/dtos/brands/brands.dto';

@ApiTags('Brands')
@Controller('/custom/brands')
export class BrandsController {
  constructor(private _brandsService: BrandsService) {}

  @Get('/')
  async getBrands(@GetUserFromRequest() user: { id: string }) {
    return this._brandsService.getBrands(user.id);
  }

  @Get('/:id')
  async getBrandById(
    @GetUserFromRequest() user: { id: string },
    @Param('id') id: string
  ) {
    return this._brandsService.getBrandById(user.id, id);
  }

  @Post('/')
  async createBrand(
    @GetUserFromRequest() user: { id: string },
    @Body() body: CreateBrandDto
  ) {
    return this._brandsService.createBrand(user.id, body);
  }

  @Put('/')
  async updateBrand(
    @GetUserFromRequest() user: { id: string },
    @Body() body: UpdateBrandDto
  ) {
    return this._brandsService.updateBrand(user.id, body);
  }

  @Delete('/:id')
  async deleteBrand(
    @GetUserFromRequest() user: { id: string },
    @Param('id') id: string
  ) {
    return this._brandsService.deleteBrand(user.id, id);
  }
}
