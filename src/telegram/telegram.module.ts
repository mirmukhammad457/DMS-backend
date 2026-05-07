import { Module } from '@nestjs/common';
import { TelegramService } from './services/telegram.service';
import { ConfigService } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { TelegramUpdate } from './updates/telegram.update';
import { PrismaModule } from '#/infra/prisma/prisma.module';
import { NotificationService } from './services/notification.service';
import { AppointmentReminderJob } from './jobs/appointment-reminder.job';

@Module({
  imports: [
    TelegrafModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        token: config.get('TELEGRAM_BOT_TOKEN', ''),
        launchOptions: false,
      }),
      inject: [ConfigService],
    }),
    PrismaModule,
  ],
  providers: [TelegramService, TelegramUpdate, NotificationService, AppointmentReminderJob],
  exports: [NotificationService],
})
export class TelegramModule {}
