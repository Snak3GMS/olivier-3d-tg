// handlers/message.js — sends a welcome card with a direct Mini App button.
// Replace APP_URL below with your own https://app<APP_ID>.tgcloud.ai/ URL after running `tgcloud push`.

import { api } from 'sdk';

const APP_URL = 'https://app<APP_ID>.tgcloud.ai/';

export default async function (message) {
  try {
    if (typeof api.setChatMenuButton === 'function') {
      await api.setChatMenuButton({
        chat_id: message.chat.id,
        menu_button: {
          type: 'web_app',
          text: '🥗 Рецепт Оливье',
          web_app: { url: APP_URL },
        },
      });
    }
  } catch {}

  await api.sendMessage({
    chat_id: message.chat.id,
    text: '🥗 Интерактивная 3D-игра «Рецепт Оливье» и «Селёдка под шубой».\nНажми кнопку ниже, чтобы начать!',
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '🔪 Играть',
            web_app: { url: APP_URL },
          },
        ],
      ],
    },
  });
}
