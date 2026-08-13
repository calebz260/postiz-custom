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
import { ContentPillarsService } from '@gitroom/nestjs-libraries/database/prisma/content-pillars/content-pillars.service';
import { CreateContentPillarDto } from '@gitroom/nestjs-libraries/dtos/content-pillars/create.content-pillar.dto';

@ApiTags('Content Pillars')
@Controller('/content-pillars')
export class ContentPillarsController {
  constructor(private _contentPillarsService: ContentPillarsService) {}

  @Get('/')
  getContentPillars(
    @GetOrgFromRequest() org: Organization,
    @Query('brandId') brandId?: string
  ) {
    return this._contentPillarsService.getContentPillars(org.id, brandId);
  }

  @Post('/')
  createContentPillar(
    @GetOrgFromRequest() org: Organization,
    @Body() body: CreateContentPillarDto
  ) {
    return this._contentPillarsService.createContentPillar(org.id, body);
  }

  @Put('/:id')
  editContentPillar(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Body() body: CreateContentPillarDto
  ) {
    return this._contentPillarsService.editContentPillar(org.id, id, body);
  }

  @Delete('/:id')
  deleteContentPillar(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._contentPillarsService.deleteContentPillar(org.id, id);
  }
}
