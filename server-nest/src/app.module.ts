/* eslint-disable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { MulterModule } from '@nestjs/platform-express';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TheatersModule } from './theaters/theaters.module';
import { HallsModule } from './halls/halls.module';
import { EventsModule } from './events/events.module';
import { BookingsModule } from './bookings/bookings.module';
import { TicketsModule } from './tickets/tickets.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { HallRequestsModule } from './hall-requests/hall-requests.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      serveRoot: '/',
    }),
    MulterModule.register({
      dest: join(process.cwd(), 'public', 'seats'),
    }),
    PrismaModule,
    AuthModule,
    TheatersModule,
    HallsModule,
    EventsModule,
    BookingsModule,
    TicketsModule,
    CampaignsModule,
    HallRequestsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
