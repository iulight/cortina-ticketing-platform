import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  private createSlug(name: string) {
    return name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  private async getUniqueTheaterSlug(name: string) {
    const baseSlug = this.createSlug(name) || 'institutie';
    let slug = baseSlug;
    let counter = 2;

    while (await this.prisma.theater.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    return slug;
  }

  async register(data: RegisterDto) {
    const existingAdmin = await this.prisma.admin.findUnique({
      where: { email: data.email },
    });

    if (existingAdmin) {
      throw new ConflictException('Exista deja un cont cu acest email.');
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const slug = await this.getUniqueTheaterSlug(data.theaterName);

    const { theater, admin } = await this.prisma.$transaction(async (tx) => {
      const theater = await tx.theater.create({
        data: {
          name: data.theaterName,
          slug,
          email: data.email,
          websiteUrl: data.websiteUrl || null,
        },
      });

      const admin = await tx.admin.create({
        data: {
          email: data.email,
          password: hashed,
          theaterId: theater.id,
        },
      });

      return { theater, admin };
    });

    const token = this.jwtService.sign({
      adminId: admin.id,
      theaterId: theater.id,
    });

    return {
      token,
      theaterId: theater.id,
      theater,
      admin: { id: admin.id, email: admin.email },
    };
  }

  async login(data: { email: string; password: string }) {
    const admin = await this.prisma.admin.findUnique({
      where: { email: data.email },
      include: { theater: true },
    });

    if (!admin) throw new UnauthorizedException('Credentiale incorecte.');

    const valid = await bcrypt.compare(data.password, admin.password);

    if (!valid) throw new UnauthorizedException('Credentiale incorecte.');

    const token = this.jwtService.sign({
      adminId: admin.id,
      theaterId: admin.theaterId,
    });

    return { token, theaterId: admin.theaterId, theater: admin.theater };
  }
}
