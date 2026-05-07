import { Injectable, Logger } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf } from 'telegraf';

@Injectable()
export class TelegramService {
  constructor(@InjectBot() private readonly bot: Telegraf) {}

  private readonly logger = new Logger(TelegramService.name);

  async launchBot() {
    await this.bot.launch();
  }

  async sendMessage(chatId: number, message: string) {
    try {
      await this.bot.telegram.sendMessage(chatId, message);
    } catch (err) {
      if (err instanceof Error) {
        this.logger.error(err.message, err.stack);
      } else {
        this.logger.error('Unknown error', String(err));
      }
    }
  }
}
