import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { HallRequestsService } from './hall-requests.service';

@Controller('hall-requests')
export class HallRequestsController {
  constructor(private readonly hallRequestsService: HallRequestsService) {}

  @Get('theater/:theaterId')
  findByTheater(@Param('theaterId') theaterId: string) {
    return this.hallRequestsService.findByTheater(theaterId);
  }

  @Post()
  create(@Body() body: { theaterId: string; title: string; details?: string }) {
    return this.hallRequestsService.create(body);
  }

  @Post(':id/messages')
  addMessage(
    @Param('id') id: string,
    @Body() body: { sender: string; body: string },
  ) {
    return this.hallRequestsService.addMessage(id, body);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.hallRequestsService.updateStatus(id, body.status);
  }
}
