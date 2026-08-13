import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { Organization } from '@prisma/client';
import { BrandsService } from '@gitroom/nestjs-libraries/database/prisma/brands/brands.service';
import { CreateBrandDto } from '@gitroom/nestjs-libraries/dtos/brands/create.brand.dto';
import { AddBrandReviewerDto } from '@gitroom/nestjs-libraries/dtos/brands/add.brand.reviewer.dto';
import { CheckPolicies } from '@gitroom/backend/services/auth/permissions/permissions.ability';
import {
  AuthorizationActions,
  Sections,
} from '@gitroom/backend/services/auth/permissions/permission.exception.class';

@ApiTags('Brands')
@Controller('/brands')
export class BrandsController {
  constructor(private _brandsService: BrandsService) {}

  @Get('/')
  getBrands(@GetOrgFromRequest() org: Organization) {
    return this._brandsService.getBrands(org.id);
  }

  @Get('/:id/publishing-status')
  getPublishingStatus(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._brandsService.getPublishingStatus(org.id, id);
  }

  @Get('/:id')
  getBrand(@GetOrgFromRequest() org: Organization, @Param('id') id: string) {
    return this._brandsService.getBrandById(org.id, id);
  }

  @Post('/')
  createBrand(
    @GetOrgFromRequest() org: Organization,
    @Body() body: CreateBrandDto
  ) {
    return this._brandsService.createBrand(org.id, body);
  }

  @Put('/:id')
  editBrand(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Body() body: CreateBrandDto
  ) {
    return this._brandsService.editBrand(org.id, id, body);
  }

  @Delete('/:id')
  deleteBrand(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._brandsService.deleteBrand(org.id, id);
  }

  @Get('/:id/reviewers')
  getReviewers(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._brandsService.getReviewers(org.id, id);
  }

  // Assigning reviewers is itself an approvals-governance action — gating it
  // behind Sections.ADMIN (not APPROVALS, which a plain assigned reviewer
  // can now also pass) keeps only admins able to grant/revoke the reviewer
  // role, so a reviewer can never add themselves to a brand they weren't
  // assigned to.
  @Post('/:id/reviewers')
  @CheckPolicies([AuthorizationActions.Create, Sections.ADMIN])
  addReviewer(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Body() body: AddBrandReviewerDto
  ) {
    return this._brandsService.addReviewer(org.id, id, body.userId);
  }

  @Delete('/:id/reviewers/:userId')
  @CheckPolicies([AuthorizationActions.Delete, Sections.ADMIN])
  removeReviewer(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Param('userId') userId: string
  ) {
    return this._brandsService.removeReviewer(org.id, id, userId);
  }
}
