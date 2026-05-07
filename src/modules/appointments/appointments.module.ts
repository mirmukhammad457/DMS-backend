import { Module } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';
import { AuthModule } from '#/auth/auth.module';
import { TelegramModule } from '#/telegram/telegram.module';

@Module({
  imports: [AuthModule, TelegramModule],
  controllers: [AppointmentsController],
  providers: [AppointmentsService],
})
export class AppointmentsModule {}
