import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { UsersModule } from '../users/users.module';
import { Blog } from './entities/blog.entity';
import { BlogLike } from './entities/blog-like.entity';
import { Bookmark } from './entities/bookmark.entity';
import { Tag } from '../tags/entities/tag.entity';
import { BlogsRepository } from './blogs.repository';
import { BlogsService } from './blogs.service';
import { BlogsController } from './blogs.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Blog, BlogLike, Bookmark, Tag]),
    UsersModule,
  ],
  controllers: [BlogsController],
  providers: [BlogsRepository, BlogsService, OptionalJwtAuthGuard],
  exports: [BlogsRepository, BlogsService],
})
export class BlogsModule {}
