import { Controller, Get, Param } from '@nestjs/common';
import { TicketsService } from './tickets.service';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get('verify/:qrCode')
  verify(@Param('qrCode') qrCode: string) {
    return this.ticketsService.verify(qrCode);
  }
}
