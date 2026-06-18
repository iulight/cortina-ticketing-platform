import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HallRequestsService {
  constructor(private prisma: PrismaService) {}

  private async notifyCortina(request: {
    id: string;
    title: string;
    details: string | null;
    theater: { name: string; email: string };
  }) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) return;

    const text = [
      'Cerere noua pentru configurarea unei sali',
      '',
      `Institutie: ${request.theater.name}`,
      `Email: ${request.theater.email}`,
      `Titlu: ${request.title}`,
      request.details ? `Detalii:\n${request.details}` : 'Detalii: -',
      '',
      `ID cerere: ${request.id}`,
    ].join('\n');

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text }),
          signal: AbortSignal.timeout(8000),
        },
      );

      if (!response.ok) {
        console.warn(
          `Notificarea Telegram nu a fost trimisa (${response.status}).`,
        );
      }
    } catch (error) {
      console.warn('Notificarea Telegram nu a putut fi trimisa.', error);
    }
  }

  findByTheater(theaterId: string) {
    return this.prisma.hallRequest.findMany({
      where: { theaterId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: { theaterId: string; title: string; details?: string }) {
    const request = await this.prisma.hallRequest.create({
      data: {
        theaterId: data.theaterId,
        title: data.title,
        details: data.details,
      },
      include: { messages: true, theater: true },
    });

    await this.notifyCortina(request);
    return request;
  }

  addMessage(requestId: string, data: { sender: string; body: string }) {
    return this.prisma.hallRequestMessage.create({
      data: {
        requestId,
        sender: data.sender,
        body: data.body,
      },
    });
  }

  updateStatus(id: string, status: string) {
    return this.prisma.hallRequest.update({
      where: { id },
      data: { status },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }
}
