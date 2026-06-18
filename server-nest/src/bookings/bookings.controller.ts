import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { BookingsService } from './bookings.service';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('event/:eventId')
  findByEvent(@Param('eventId') eventId: string) {
    return this.bookingsService.findByEvent(eventId);
  }

  @Get('theater/:theaterId')
  findByTheater(@Param('theaterId') theaterId: string) {
    return this.bookingsService.findByTheater(theaterId);
  }

  @Post()
  create(
    @Body()
    body: {
      eventId: string;
      seatId: string;
      buyerName: string;
      buyerEmail: string;
      buyerPhone?: string;
    },
  ) {
    return this.bookingsService.create(body);
  }

  @Post('demo-ticket')
  createDemoTicket(
    @Body()
    body: {
      eventId: string;
      eventTitle: string;
      buyerName: string;
      seats: { id: string; rowLabel: string; seatNumber: number; zone: string }[];
    },
  ) {
    return this.bookingsService.createDemoTicket(body);
  }

  @Patch(':id/confirm')
  confirm(@Param('id') id: string) {
    return this.bookingsService.confirm(id);
  }
}
