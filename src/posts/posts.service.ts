import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

const postFields = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
  author: { id: true, username: true },
};

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
  ) {}

  async create(dto: CreatePostDto, userId: number) {
    const post = this.postsRepository.create({
      title: dto.title,
      content: dto.content,
      author: { id: userId },
    });
    const saved = await this.postsRepository.save(post);
    return this.findOne(saved.id);
  }

  findAll() {
    return this.postsRepository.find({
      relations: { author: true },
      select: postFields,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: { author: true },
      select: postFields,
    });
    if (!post) {
      throw new NotFoundException('Пост не найден');
    }
    return post;
  }

  async update(id: number, dto: UpdatePostDto, userId: number) {
    const post = await this.findOwnPost(id, userId);
    if (dto.title) {
      post.title = dto.title;
    }
    if (dto.content) {
      post.content = dto.content;
    }
    await this.postsRepository.save(post);
    return this.findOne(id);
  }

  async remove(id: number, userId: number) {
    const post = await this.findOwnPost(id, userId);
    await this.postsRepository.remove(post);
  }

  private async findOwnPost(id: number, userId: number) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: { author: true },
    });
    if (!post) {
      throw new NotFoundException('Пост не найден');
    }
    if (post.author.id !== userId) {
      throw new ForbiddenException('Это не ваш пост');
    }
    return post;
  }
}
