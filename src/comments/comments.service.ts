import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { PostsService } from '../posts/posts.service';

const commentFields = {
  id: true,
  text: true,
  createdAt: true,
  author: { id: true, username: true },
};

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    private postsService: PostsService,
  ) {}

  async create(postId: number, dto: CreateCommentDto, userId: number) {
    await this.postsService.findOne(postId);

    const comment = this.commentsRepository.create({
      text: dto.text,
      post: { id: postId },
      author: { id: userId },
    });
    const saved = await this.commentsRepository.save(comment);
    return this.findOne(saved.id);
  }

  async findByPost(postId: number) {
    await this.postsService.findOne(postId);

    return this.commentsRepository.find({
      where: { post: { id: postId } },
      relations: { author: true },
      select: commentFields,
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(id: number) {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: { author: true },
      select: commentFields,
    });
    if (!comment) {
      throw new NotFoundException('Комментарий не найден');
    }
    return comment;
  }

  async update(id: number, dto: CreateCommentDto, userId: number) {
    const comment = await this.findOwnComment(id, userId);
    comment.text = dto.text;
    await this.commentsRepository.save(comment);
    return this.findOne(id);
  }

  async remove(id: number, userId: number) {
    const comment = await this.findOwnComment(id, userId);
    await this.commentsRepository.remove(comment);
  }

  private async findOwnComment(id: number, userId: number) {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: { author: true },
    });
    if (!comment) {
      throw new NotFoundException('Комментарий не найден');
    }
    if (comment.author.id !== userId) {
      throw new ForbiddenException('Это не ваш комментарий');
    }
    return comment;
  }
}
