import { Bot } from 'grammy';
import OpenAI from 'openai';

const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
const openaiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

if (!telegramToken || !openaiKey) {
  console.error('Missing TELEGRAM_BOT_TOKEN or OPENAI_API_KEY environment variable.');
  process.exit(1);
}

const bot = new Bot(telegramToken);
const openai = new OpenAI({ apiKey: openaiKey });

bot.command('start', async (ctx) => {
  await ctx.reply('مرحبًا! أرسل رسالتك وسأحاول مساعدتك باستخدام الذكاء الاصطناعي.');
});

bot.command('help', async (ctx) => {
  await ctx.reply('أرسل رسالة نصية للحصول على رد. هذا إصدار تجريبي ولا يحتفظ بسجل المحادثة.');
});

bot.on('message:text', async (ctx) => {
  const prompt = ctx.message.text.trim();
  if (!prompt || prompt.startsWith('/')) return;

  await ctx.replyWithChatAction('typing');
  try {
    const response = await openai.responses.create({
      model,
      instructions: 'أجب بوضوح وباختصار. إذا كتب المستخدم بالعربية فأجب بالعربية.',
      input: prompt,
      max_output_tokens: 500
    });
    const answer = response.output_text?.trim();
    await ctx.reply(answer || 'لم أتمكن من إنشاء رد. حاول مرة أخرى.');
  } catch (error) {
    console.error('AI request failed:', error);
    await ctx.reply('تعذّر الحصول على رد حاليًا. تحقق من إعدادات الخدمة وحاول لاحقًا.');
  }
});

bot.catch((error) => {
  console.error('Telegram bot error:', error);
});

await bot.start({
  onStart: (botInfo) => console.log(`Bot @${botInfo.username} is running.`)
});
