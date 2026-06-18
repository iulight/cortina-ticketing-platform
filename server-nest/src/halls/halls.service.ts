/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { UpdateHallDto } from './dto/update-hall.dto';

type CanvasSeat = {
  row: number;
  seat: number;
  zone: string;
};

@Injectable()
export class HallsService {
  constructor(private prisma: PrismaService) {}

  findByTheater(theaterId: string) {
    return this.prisma.hall.findMany({ where: { theaterId } });
  }

  findOne(id: string) {
    return this.prisma.hall.findUnique({ where: { id } });
  }

  findSeats(hallId: string) {
    return this.prisma.seat.findMany({
      where: { hallId },
      orderBy: [{ rowLabel: 'asc' }, { seatNumber: 'asc' }],
    });
  }

  async create(data: CreateHallDto) {
    const hall = await this.prisma.hall.create({
      data: {
        theaterId: data.theaterId,
        name: data.name,
        address: data.address,
        rows: data.rows,
        seatsPerRow: data.seatsPerRow,
        canvasData: data.canvasData as any,
      },
    });
    const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const canvasData = data.canvasData as
      | { seatsData?: CanvasSeat[] }
      | undefined;
    const canvasSeats = Array.isArray(canvasData?.seatsData)
      ? canvasData.seatsData
      : [];
    const seatsData: {
      hallId: string;
      rowLabel: string;
      seatNumber: number;
      zone: string;
    }[] = [];
    for (let r = 0; r < data.rows; r++) {
      for (let s = 1; s <= data.seatsPerRow; s++) {
        const canvasSeat = canvasSeats.find(
          (seat) => seat.row === r && seat.seat === s - 1,
        );

        seatsData.push({
          hallId: hall.id,
          rowLabel: rowLabels[r],
          seatNumber: s,
          zone: canvasSeat?.zone ?? (r < 2 ? 'VIP' : 'Parter'),
        });
      }
    }
    await this.prisma.seat.createMany({ data: seatsData });
    return { hall, seatsGenerated: seatsData.length };
  }

  async update(id: string, data: UpdateHallDto) {
    const updateData: any = {};

    if (data.name !== undefined) {
      updateData.name = data.name;
    }
    if (data.address !== undefined) {
      updateData.address = data.address;
    }
    if (data.rows !== undefined) {
      updateData.rows = data.rows;
    }
    if (data.seatsPerRow !== undefined) {
      updateData.seatsPerRow = data.seatsPerRow;
    }
    if (data.canvasData !== undefined) {
      updateData.canvasData = data.canvasData;
    }

    return this.prisma.hall.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    const eventsCount = await this.prisma.event.count({ where: { hallId: id } });

    if (eventsCount > 0) {
      throw new ConflictException(
        'Sala nu poate fi stearsa deoarece are evenimente atasate.',
      );
    }

    await this.prisma.seat.deleteMany({ where: { hallId: id } });
    return this.prisma.hall.delete({ where: { id } });
  }

  updateSeatPreview(seatId: string, previewUrl: string) {
    return this.prisma.seat.update({
      where: { id: seatId },
      data: { previewUrl },
    });
  }
}
