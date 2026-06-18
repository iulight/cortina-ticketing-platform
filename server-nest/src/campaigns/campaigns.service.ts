import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as nodemailer from 'nodemailer';

@Injectable()
export class CampaignsService {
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

  findByTheater(theaterId: string) {
    return this.prisma.emailCampaign.findMany({
      where: { theaterId },
      orderBy: { sentAt: 'desc' },
    });
  }

  async send(data: {
    theaterId: string;
    subject: string;
    bodyHtml: string;
    segmentFilter?: string;
  }) {
    const bookings = await this.prisma.booking.findMany({
      where: {
        event: { theaterId: data.theaterId },
        status: 'paid',
        ...(data.segmentFilter === 'VIP' && { seat: { zone: 'VIP' } }),
      },
      include: { seat: true },
    });

    const emails = [...new Set(bookings.map((b) => b.buyerEmail))];

    const campaign = await this.prisma.emailCampaign.create({
      data: {
        theaterId: data.theaterId,
        subject: data.subject,
        bodyHtml: data.bodyHtml,
        segmentFilter: data.segmentFilter ?? null,
        status: 'sent',
        sentAt: new Date(),
      },
    });

    const mailer = this.getMailer();

    if (!mailer) {
      return { campaign, sentTo: 0, warning: 'Emailul nu este configurat.' };
    }

    const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

    for (const email of emails) {
      await mailer.sendMail({
        from,
        to: email,
        subject: data.subject,
        html: data.bodyHtml,
      });
    }

    return { campaign, sentTo: emails.length };
  }
}
