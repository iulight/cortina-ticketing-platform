import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  private slugify(value: string) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  findByTheater(theaterId: string) {
    return this.prisma.event.findMany({
      where: { theaterId },
      include: { hall: true, prices: true },
      orderBy: { eventDate: 'asc' },
    });
  }

  findOne(id: string) {
    return this.prisma.event.findUnique({
      where: { id },
      include: { hall: true, prices: true },
    });
  }

  async findBySlug(slug: string) {
    const events = await this.prisma.event.findMany({
      include: { hall: true, prices: true },
      orderBy: { eventDate: 'asc' },
    });

    const event = events.find((item) => this.slugify(item.title) === slug);

    if (!event) {
      throw new NotFoundException('Evenimentul nu a fost gasit.');
    }

    return event;
  }

  create(data: {
    theaterId: string;
    hallId: string;
    title: string;
    description?: string;
    eventDate: string;
    posterUrl?: string;
    prices?: { zone: string; price: number; currency?: string }[];
  }) {
    return this.prisma.event.create({
      data: {
        theaterId: data.theaterId,
        hallId: data.hallId,
        title: data.title,
        description: data.description,
        posterUrl: data.posterUrl,
        eventDate: new Date(data.eventDate),
        status: 'live',
        prices: data.prices?.length
          ? {
              create: data.prices.map((price) => ({
                zone: price.zone,
                price: price.price,
                currency: price.currency ?? 'MDL',
              })),
            }
          : undefined,
      },
      include: { hall: true, prices: true },
    });
  }

  update(
    id: string,
    data: {
      title?: string;
      description?: string;
      hallId?: string;
      eventDate?: string;
      posterUrl?: string;
      status?: string;
      prices?: { zone: string; price: number; currency?: string }[];
    },
  ) {
    return this.prisma.event.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        hallId: data.hallId,
        posterUrl: data.posterUrl,
        status: data.status,
        eventDate: data.eventDate ? new Date(data.eventDate) : undefined,
        prices: data.prices
          ? {
              deleteMany: {},
              create: data.prices.map((price) => ({
                zone: price.zone,
                price: price.price,
                currency: price.currency ?? 'MDL',
              })),
            }
          : undefined,
      },
      include: { hall: true, prices: true },
    });
  }

  async remove(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException('Evenimentul nu a fost gasit.');
    }

    return this.prisma.$transaction(async (transaction) => {
      await transaction.ticket.deleteMany({
        where: { booking: { eventId: id } },
      });
      await transaction.booking.deleteMany({ where: { eventId: id } });
      await transaction.priceCategory.deleteMany({ where: { eventId: id } });
      return transaction.event.delete({ where: { id } });
    });
  }
}
