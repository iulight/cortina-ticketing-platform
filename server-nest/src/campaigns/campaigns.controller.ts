import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get('theater/:theaterId')
  findByTheater(@Param('theaterId') theaterId: string) {
    return this.campaignsService.findByTheater(theaterId);
  }

  @UseGuards(JwtGuard)
  @Post('send')
  send(
    @Body()
    body: {
      theaterId: string;
      subject: string;
      bodyHtml: string;
      segmentFilter?: string;
    },
  ) {
    return this.campaignsService.send(body);
  }
}
