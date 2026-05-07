import { Start, Update, On, Ctx } from 'nestjs-telegraf';
import { Markup, Context } from 'telegraf';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { normalizePhone } from '../utils/phone.utils';

@Update()
export class TelegramUpdate {
  constructor(private readonly prisma: PrismaService) {}

  @Start()
  async start(@Ctx() ctx: Context) {
    await ctx.reply(
      'Please share your phone number',
      Markup.keyboard([Markup.button.contactRequest('Share phone number')])
        .oneTime()
        .resize(),
    );
  }

  @On('contact')
  async contact(@Ctx() ctx: Context) {
    if (!ctx.message || !('contact' in ctx.message) || !ctx.chat) {
      return;
    }
    if (ctx.message.contact.user_id !== ctx.from?.id) {
      await ctx.reply('Please share your own phone number');
      return;
    }

    const phoneNumber = normalizePhone(ctx.message.contact.phone_number);
    const chatId = ctx.chat.id;

    await this.prisma.telegramBot.upsert({
      where: { phoneNumber },
      update: { chatId: String(chatId) },
      create: {
        phoneNumber,
        chatId: String(chatId),
      },
    });

    await ctx.reply('✅ Telegram successfully linked', Markup.removeKeyboard());
  }
}
