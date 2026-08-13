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
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';
import { Organization, User, ContentIdeaStatus } from '@prisma/client';
import { ContentIdeasService } from '@gitroom/nestjs-libraries/database/prisma/content-ideas/content-ideas.service';
import { CreateContentIdeaDto } from '@gitroom/nestjs-libraries/dtos/content-ideas/create.content-idea.dto';

@ApiTags('Content Ideas')
@Controller('/content-ideas')
export class ContentIdeasController {
  constructor(private _contentIdeasService: ContentIdeasService) {}

  @Get('/')
  getContentIdeas(
    @GetOrgFromRequest() org: Organization,
    @Query('brandId') brandId?: string,
    @Query('pillarId') pillarId?: string,
    @Query('campaignId') campaignId?: string,
    @Query('status') status?: ContentIdeaStatus
  ) {
    return this._contentIdeasService.getContentIdeas(org.id, {
      brandId,
      pillarId,
      campaignId,
      status,
    });
  }

  @Post('/')
  createContentIdea(
    @GetOrgFromRequest() org: Organization,
    @GetUserFromRequest() user: User,
    @Body() body: CreateContentIdeaDto
  ) {
    return this._contentIdeasService.createContentIdea(
      org.id,
      user.id,
      body
    );
  }

  @Put('/:id')
  editContentIdea(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Body() body: CreateContentIdeaDto
  ) {
    return this._contentIdeasService.editContentIdea(org.id, id, body);
  }

  @Delete('/:id')
  deleteContentIdea(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._contentIdeasService.deleteContentIdea(org.id, id);
  }
}
