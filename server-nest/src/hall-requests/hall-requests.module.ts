import { Module } from '@nestjs/common';
import { HallRequestsController } from './hall-requests.controller';
import { HallRequestsService } from './hall-requests.service';

@Module({
  controllers: [HallRequestsController],
  providers: [HallRequestsService],
})
export class HallRequestsModule {}
