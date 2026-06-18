import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as QRCode from 'qrcode';
import * as nodemailer from 'nodemailer';
import { randomUUID } from 'crypto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  private getMailer() {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass) {
      return null;
    }

    if (process.env.EMAIL_HOST) {
      return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT ?? 587),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: { user, pass },
      });
    }

    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  async expireStaleBookings(eventId: string) {
    await this.prisma.booking.updateMany({
      where: {
        eventId,
        status: 'pending',
        expiresAt: { lte: new Date() },
      },
      data: { status: 'expired' },
    });
  }

  async findByEvent(eventId: string) {
    await this.expireStaleBookings(eventId);
    return this.prisma.booking.findMany({
      where: { eventId },
      include: { seat: true },
    });
  }

  async findByTheater(theaterId: string) {
    return this.prisma.booking.findMany({
      where: { event: { theaterId } },
      orderBy: { createdAt: 'desc' },
      include: {
        event: true,
        seat: true,
        ticket: true,
      },
    });
  }

  async create(data: {
    eventId: string;
    seatId: string;
    buyerName: string;
    buyerEmail: string;
    buyerPhone?: string;
  }) {
    const existing = await this.prisma.booking.findFirst({
      where: {
        seatId: data.seatId,
        eventId: data.eventId,
        OR: [
          { status: 'paid' },
          { status: 'pending', expiresAt: { gt: new Date() } },
        ],
      },
    });

    if (existing) {
      throw new ConflictException('Locul este deja rezervat.');
    }

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    return this.prisma.booking.create({
      data: {
        ...data,
        buyerPhone: data.buyerPhone ?? '',
        status: 'pending',
        expiresAt,
      },
    });
  }

  async confirm(id: string) {
    const existingBooking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        event: true,
        seat: true,
      },
    });

    if (!existingBooking) {
      throw new NotFoundException('Rezervarea nu a fost gasita.');
    }

    const existingTicket = await this.prisma.ticket.findUnique({
      where: { bookingId: existingBooking.id },
    });

    if (existingTicket) {
      const qrImage = await QRCode.toDataURL(existingTicket.qrCode);
      const emailSent = await this.sendConfirmationEmail({
        booking: existingBooking,
        qrImage,
      });

      return {
        booking: existingBooking,
        ticket: existingTicket,
        qrImage,
        emailSent,
      };
    }

    const booking = await this.prisma.booking.update({
      where: { id },
      data: { status: 'paid' },
      include: {
        event: true,
        seat: true,
      },
    });

    const qrCode = `DT-${booking.id}-${booking.seatId}`;

    const ticket = await this.prisma.ticket.create({
      data: { bookingId: booking.id, qrCode },
    });

    const qrImage = await QRCode.toDataURL(qrCode);

    const emailSent = await this.sendConfirmationEmail({ booking, qrImage });

    return { booking, ticket, qrImage, emailSent };
  }

  async createDemoTicket(data: {
    eventId: string;
    eventTitle: string;
    buyerName: string;
    seats: { id: string; rowLabel: string; seatNumber: number; zone: string }[];
  }) {
    const createdAt = new Date();

    return Promise.all(
      data.seats.map(async (seat) => {
        const ticketId = randomUUID();
        const bookingId = randomUUID();
        const qrCode = `DEMO-${data.eventId}-${seat.id}-${ticketId}`;
        const qrImage = await QRCode.toDataURL(qrCode);

        return {
          booking: {
            id: bookingId,
            buyerName: data.buyerName,
            event: { title: data.eventTitle, eventDate: createdAt },
            seat,
          },
          ticket: { id: ticketId, qrCode, issuedAt: createdAt },
          qrImage,
          emailSent: false,
        };
      }),
    );
  }

  private async sendConfirmationEmail({
    booking,
    qrImage,
  }: {
    booking: {
      buyerEmail: string;
      buyerName: string;
      event: { title: string; eventDate: Date };
      seat: { rowLabel: string; seatNumber: number; zone: string };
    };
    qrImage: string;
  }) {
    const mailer = this.getMailer();

    if (!mailer) {
      console.warn(
        'Emailul de confirmare nu a fost trimis: lipsesc EMAIL_USER sau EMAIL_PASS.',
      );
      return false;
    }

    const qrBase64 = qrImage.split(',')[1];
    const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;
    const eventDate = booking.event.eventDate.toLocaleDateString('ro-RO', {
      timeZone: 'Europe/Chisinau',
    });
    const eventTime = booking.event.eventDate.toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Europe/Chisinau',
    });

    try {
      await mailer.sendMail({
        from,
        to: booking.buyerEmail,
        subject: `Bilet confirmat - ${booking.event.title}`,
        text: [
          `Bilet confirmat - ${booking.event.title}`,
          `Buna, ${booking.buyerName}!`,
          `Data: ${eventDate}`,
          `Ora: ${eventTime}`,
          `Loc: Rand ${booking.seat.rowLabel}, loc ${booking.seat.seatNumber}`,
          `Zona: ${booking.seat.zone}`,
          'Prezinta codul QR atasat la intrare.',
        ].join('\n'),
        html: `
          <div style="font-family: Arial, sans-serif; color: #17110f; line-height: 1.6;">
            <p style="letter-spacing: 2px; text-transform: uppercase; color: #567fa7; font-size: 12px;">Cortina</p>
            <h2 style="font-size: 28px; margin: 8px 0 12px;">Bilet confirmat</h2>
            <p>Buna, <strong>${booking.buyerName}</strong>!</p>
            <p>Rezervarea pentru <strong>${booking.event.title}</strong> a fost confirmata.</p>
            <p>
              Data: ${eventDate}<br />
              Ora: ${eventTime}<br />
              Loc: Rand ${booking.seat.rowLabel}, loc ${booking.seat.seatNumber}<br />
              Zona: ${booking.seat.zone}
            </p>
            <p>Prezinta codul QR de mai jos la intrare.</p>
            <img src="cid:ticket-qr" alt="QR Code" style="width: 180px; height: 180px;" />
          </div>
        `,
        attachments: [
          {
            filename: 'cortina-bilet-qr.png',
            content: qrBase64,
            encoding: 'base64',
            cid: 'ticket-qr',
          },
        ],
      });
      console.log(`Email de confirmare trimis catre ${booking.buyerEmail}.`);
      return true;
    } catch (error) {
      console.error('Eroare la trimiterea emailului de confirmare:', error);
      return false;
    }
  }
}
