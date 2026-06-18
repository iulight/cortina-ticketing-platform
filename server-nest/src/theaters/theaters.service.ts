import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTheaterDto } from './dto/create-theater.dto';
import { UpdateTheaterDto } from './dto/update-theater.dto';

@Injectable()
export class TheatersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.theater.findMany();
  }

  findOne(id: string) {
    return this.prisma.theater.findUnique({ where: { id } });
  }

  findBySlug(slug: string) {
    return this.prisma.theater.findUnique({ where: { slug } });
  }

  create(data: CreateTheaterDto) {
    return this.prisma.theater.create({ data });
  }

  update(id: string, data: UpdateTheaterDto) {
    return this.prisma.theater.update({ where: { id }, data });
  }

  remove(id: string) {
    return this.prisma.theater.delete({ where: { id } });
  }
}
