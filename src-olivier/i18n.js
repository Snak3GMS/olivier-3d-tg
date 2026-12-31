// src-olivier/i18n.js — Lightweight RU / EN internationalization (i18n).

import { tg } from './api.js';

const DICT = {
  ru: {
    title_olivier: 'Рецепт Оливье',
    title_shuba: 'Селёдка под шубой',
    sub_olivier: 'Успей за 90 секунд до боя курантов: нарезай по 5 мм, сгребай в салатник и попади в 67% майонеза.',
    sub_shuba: 'Нарежь селёдку, натри овощи на тёрке, выложи ровными слоями и промажь Провансалем.',
    btn_olivier: '🥗 Оливье',
    btn_shuba: '🐟 Шуба',
    btn_start: '🔪 Начать (90с)',
    btn_endless: '♾ Без таймера',
    btn_top: '🏆 Топ',
    btn_sweep: '⬆️ Сгрести в салатник',
    btn_to_stir: '🥄 К замесу!',
    btn_drop: '🎯 Бросить на салат!',
    btn_replay: '🔪 Сыграть ещё',
    btn_postcard: '📸 Открытка',
    btn_close: 'Закрыть',
    pts: 'очк.',
    stage_garnish: 'Финальная подача',
    center_bonus: '🎯 в центр +300',
    stat_score: 'Итог очков',
    stat_acc: 'Точность',
    stat_mayo: 'Провансаль',
    lb_title: '🏆 Рейтинг — Рецепт Оливье',
    lb_loading: 'Загружаем лучших шефов…',
    lb_empty: 'Пока рекордов нет — стань первым шефом!',
    lb_local_note: 'Открыто вне Telegram — рекорд сохранится локально. Для общего рейтинга открой через @YOUR_BOT_USERNAME.',
    toast_cat: 'Мяу! Барсик пока присматривает за колбасой…',
    toast_gift: '🎁 Сюрприз внутри — секретный рецепт бабушки!',
    toast_nut: 'Щёлк-щёлк! Щелкунчик на страже стола!',
    toast_snow: '☃️ Снеговик машет и нагнал метель за окном!',
    toast_tree: '🎄 Ёлочка, гори!',
    toast_clink: 'Дзинь! С наступающим! 🥂',
    grandma_btn: '📞 Бабушка',
    grandma_name: 'Бабушка',
    grandma_incoming: 'Входящий звонок…',
    grandma_answer: 'Ответить',
    grandma_salt: '«Посоли на глаз!» +250 ✨',
    grandma_balcony: '«На балкон охладиться!» ❄️',
    grandma_spoon: '«Ещё ложечку мазика!» ✨',
    postcard_saved: 'Файл отправлен в «Загрузки»! 📸',
    postcard_title: '📸 Новогодняя открытка',
    postcard_hint_tg: 'Нажми «В чат с ботом» — откроешь фото там и сохранишь в галерею в 1 тап.',
    postcard_hint_web: 'Нажми «Скачать» или зажми картинку, чтобы сохранить открытку.',
    postcard_send_tg: '📨 В чат с ботом',
    postcard_share: '📤 Поделиться',
    postcard_download: '💾 Скачать',
    postcard_share_err: 'Не удалось открыть меню отправки — сохрани через чат с ботом.',
    postcard_sent: 'Открытка отправлена в чат с ботом! 🎉',
    postcard_send_err: 'Не удалось отправить — нажми «Начать» в чате с ботом.',
  },
  en: {
    title_olivier: 'Olivier Salad 3D',
    title_shuba: 'Herring Under Fur',
    sub_olivier: 'Beat the 90s countdown: slice 5 mm cubes, sweep into the bowl and hit 67% mayo.',
    sub_shuba: 'Chop the herring, grate veggies into flat layers and top with creamy mayo.',
    btn_olivier: '🥗 Olivier',
    btn_shuba: '🐟 Shuba',
    btn_start: '🔪 Play (90s)',
    btn_endless: '♾ Endless',
    btn_top: '🏆 Top',
    btn_sweep: '⬆️ Sweep into bowl',
    btn_to_stir: '🥄 Mix it!',
    btn_drop: '🎯 Drop garnish!',
    btn_replay: '🔪 Play again',
    btn_postcard: '📸 Postcard',
    btn_close: 'Close',
    pts: 'pts',
    stage_garnish: 'Final garnish',
    center_bonus: '🎯 bullseye +300',
    stat_score: 'Score',
    stat_acc: 'Accuracy',
    stat_mayo: 'Mayo',
    lb_title: '🏆 Leaderboard — Olivier',
    lb_loading: 'Loading top chefs…',
    lb_empty: 'No scores yet — be the first chef!',
    lb_local_note: 'Opened outside Telegram — score saved locally. Open via bot for global rankings.',
    toast_cat: 'Meow! Barsik is watching the sausage…',
    toast_gift: '🎁 Grandma’s secret recipe is inside!',
    toast_nut: 'Clack-clack! Nutcracker guards the table!',
    toast_snow: '☃️ Snowman waves and summons a blizzard!',
    toast_tree: '🎄 Shake the holiday pine!',
    toast_clink: 'Cheers! Happy New Year! 🥂',
    grandma_btn: '📞 Grandma',
    grandma_name: 'Grandma',
    grandma_incoming: 'Incoming call…',
    grandma_answer: 'Answer',
    grandma_salt: '“A pinch of salt!” +250 ✨',
    grandma_balcony: '“Cool it on the balcony!” ❄️',
    grandma_spoon: '“One more spoon!” ✨',
    postcard_saved: 'Sent to Downloads! 📸',
    postcard_title: '📸 Holiday Postcard',
    postcard_hint_tg: 'Tap «Send to chat» — open the photo there to save it to your gallery in 1 tap.',
    postcard_hint_web: 'Tap «Download» or long-press the image to save your postcard.',
    postcard_send_tg: '📨 Send to chat',
    postcard_share: '📤 Share',
    postcard_download: '💾 Download',
    postcard_share_err: 'Could not open share sheet — save it via your bot chat instead.',
    postcard_sent: 'Postcard sent to your bot chat! 🎉',
    postcard_send_err: 'Could not send — start the bot chat first.',
  },
};

function detectLang() {
  try {
    const saved = localStorage.getItem('olivier_lang');
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {}
  const code = String(tg?.initDataUnsafe?.user?.language_code || navigator.language || 'ru').toLowerCase();
  return code.startsWith('ru') || code.startsWith('uk') || code.startsWith('be') || code.startsWith('kk') ? 'ru' : 'en';
}

let currentLang = detectLang();
export const getLang = () => currentLang;
export function t(key) {
  return DICT[currentLang]?.[key] ?? DICT.ru[key] ?? key;
}
export function toggleLang() {
  currentLang = currentLang === 'ru' ? 'en' : 'ru';
  try { localStorage.setItem('olivier_lang', currentLang); } catch {}
  return currentLang;
}
