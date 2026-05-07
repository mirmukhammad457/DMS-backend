import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { TelegramService } from './services/telegram.service';

async function bootstrapBot() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const telegramService = app.get(TelegramService);

  await telegramService.launchBot();
}

void bootstrapBot();
