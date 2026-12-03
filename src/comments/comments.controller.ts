import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { AuthGuard } from '../auth/auth.guard';
import { AuthRequest } from '../auth/auth-request';

@ApiTags('comments')
@Controller()
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Get('posts/:postId/comments')
  findByPost(@Param('postId', ParseIntPipe) postId: number) {
    return this.commentsService.findByPost(postId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post('posts/:postId/comments')
  create(
    @Param('postId', ParseIntPipe) postId: number,
    @Body() dto: CreateCommentDto,
    @Req() req: AuthRequest,
  ) {
    return this.commentsService.create(postId, dto, req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Patch('comments/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateCommentDto,
    @Req() req: AuthRequest,
  ) {
    return this.commentsService.update(id, dto, req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Delete('comments/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.commentsService.remove(id, req.user.id);
  }
}
