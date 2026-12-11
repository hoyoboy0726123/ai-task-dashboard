// ai-task-dashboard/lib/telegram.ts
import { getEnv } from './cf';

export async function sendTelegramNotification(message: string) {
  const env = getEnv();
  const BOT_TOKEN = env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID;
  if (!BOT_TOKEN || !chatId) {
    console.warn("Telegram configuration missing (Token or Chat ID)");
    return false;
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
      }),
    });
    return response.ok;
  } catch (error) {
    console.error('Telegram Notification Error:', error);
    return false;
  }
}
