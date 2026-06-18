import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async verify(qrCode: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { qrCode },
      include: {
        booking: {
          include: {
            seat: true,
            event: true,
          },
        },
      },
    });

    if (!ticket) throw new NotFoundException('Bilet inexistent.');

    if (ticket.usedAt) {
      throw new BadRequestException('Biletul a fost deja folosit.');
    }

    await this.prisma.ticket.update({
      where: { id: ticket.id },
      data: { usedAt: new Date() },
    });

    return {
      buyerName: ticket.booking.buyerName,
      eventTitle: ticket.booking.event.title,
      eventDate: ticket.booking.event.eventDate,
      rowLabel: ticket.booking.seat.rowLabel,
      seatNumber: ticket.booking.seat.seatNumber,
      zone: ticket.booking.seat.zone,
    };
  }
}
