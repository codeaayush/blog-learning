import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../common/enums/role.enum';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { QueryBlogsDto } from './dto/query-blogs.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@ApiTags('blogs')
@Controller({ path: 'blogs', version: '1' })
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) { }

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published blogs (cursor pagination)' })
  async list(@Query() q: QueryBlogsDto) {
    const limit = q.limit ?? 20;
    return this.blogsService.listPublic({
      cursor: q.cursor,
      limit,
      status: q.status,
      authorId: q.authorId,
      tag: q.tag,
      q: q.q,
    });
  }

  // TODO: [CODE REVIEW] Use DTO with class-validator for limit instead of manual parsing
  @Public()
  @Get('popular')
  @ApiOperation({ summary: 'Popular blogs (cached)' })
  async popular(@Query('limit') limit = '10') {
    const n = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    return this.blogsService.popular(n);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Current author/admin blogs (includes drafts)' })
  async mine(@CurrentUser() user: JwtPayload, @Query() q: QueryBlogsDto) {
    const limit = q.limit ?? 20;
    return this.blogsService.listMine(user.sub, {
      cursor: q.cursor,
      limit,
      status: q.status,
      tag: q.tag,
      q: q.q,
    });
  }

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get blog by slug' })
  async bySlug(@Param('slug') slug: string, @CurrentUser() user?: JwtPayload) {
    return this.blogsService.getBySlug(slug, user);
  }

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  @ApiOperation({ summary: 'Get blog by id' })
  async byId(@Param('id') id: string, @CurrentUser() user?: JwtPayload) {
    return this.blogsService.getById(id, user);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Author)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create blog' })
  async create(@CurrentUser() user: JwtPayload, @Body() dto: CreateBlogDto) {
    return this.blogsService.create(user.sub, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Author)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update blog' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateBlogDto,
  ) {
    return this.blogsService.update(id, user, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Author)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Soft-delete blog' })
  async remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.blogsService.remove(id, user);
  }

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Like or unlike' })
  async like(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body('like') like: boolean,
  ) {
    return this.blogsService.setLike(user.sub, id, !!like);
  }

  @Post(':id/bookmark')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Bookmark or remove bookmark' })
  async bookmark(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body('bookmark') bookmark: boolean,
  ) {
    return this.blogsService.setBookmark(user.sub, id, !!bookmark);
  }

  @Get(':id/engagement')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Like/bookmark state for current user' })
  async engagement(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.blogsService.getEngagement(user.sub, id);
  }
}
