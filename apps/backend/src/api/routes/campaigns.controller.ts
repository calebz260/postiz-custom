import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { Organization } from '@prisma/client';
import { CampaignsService } from '@gitroom/nestjs-libraries/database/prisma/campaigns/campaigns.service';
import { CreateCampaignDto } from '@gitroom/nestjs-libraries/dtos/campaigns/create.campaign.dto';

@ApiTags('Campaigns')
@Controller('/campaigns')
export class CampaignsController {
  constructor(private _campaignsService: CampaignsService) {}

  @Get('/')
  getCampaigns(
    @GetOrgFromRequest() org: Organization,
    @Query('brandId') brandId?: string
  ) {
    return this._campaignsService.getCampaigns(org.id, brandId);
  }

  @Get('/:id')
  getCampaign(@GetOrgFromRequest() org: Organization, @Param('id') id: string) {
    return this._campaignsService.getCampaignById(org.id, id);
  }

  @Get('/:id/publishing-status')
  getPublishingStatus(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._campaignsService.getPublishingStatus(org.id, id);
  }

  @Post('/')
  createCampaign(
    @GetOrgFromRequest() org: Organization,
    @Body() body: CreateCampaignDto
  ) {
    return this._campaignsService.createCampaign(org.id, body);
  }

  @Put('/:id')
  editCampaign(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Body() body: CreateCampaignDto
  ) {
    return this._campaignsService.editCampaign(org.id, id, body);
  }

  @Delete('/:id')
  deleteCampaign(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._campaignsService.deleteCampaign(org.id, id);
  }
}
