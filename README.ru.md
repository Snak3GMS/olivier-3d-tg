# 🥗 Рецепт Оливье — 3D Telegram Mini App

[🇬🇧 English](README.md) · **🇷🇺 Русский**

Интерактивная новогодняя 3D-мини-игра для Telegram (Three.js + Telegram Serverless / `tgcloud`):

- **Два рецепта:**
  - **🥗 Оливье** — пространственная 3D-нарезка ножом по 26 долькам (реальный срез и разрез пополам с раскрытием текстуры мякоти и желтка!), сгребание кубиков в хрустальный салатник, горошек с уворачивающимся тазиком и котом Барсиком, Провансаль 67% по кольцам, замес по тахометру и финальная подача под бой курантов.
  - **🐟 Селёдка под шубой** — селёдка нарезается ножом, а картошка, морковка, свёкла и яйцо **натираются на 3D-тёрке** и выкладываются ровными горизонтальными слоями.
- **Бесконечный режим (`♾`)** — открывается после первой завершённой игры (без таймера и потери сердец).
- **Живая новогодняя кухня** — тёплая стена, запотевшее окно со снегом и живым костром снаружи (**можно рисовать пальцем по стеклу** в меню и финале!), свеча, бокалы, 3D-модели ёлки/венка/Щелкунчика/снеговика/подарков/кота Барсика + интерактивные пасхалки со своими звуками.
- **Случайный звонок от бабушки (`📞`)** — на этапе майонеза/замеса с 5-секундными эффектами (дождь соли, «балкон» с метелью, турбо-ложка).
- **Полароид-открытка (`📸`)** — снимок вашего 3D-салата в белой рамке с датой, рангом и очками для сохранения или отправки в чат.
- **i18n (`RU / EN`)** — автоопределение языка из Telegram и кнопка переключения `RU`/`EN`.
- **Глобальный топ** — хранится в SQLite (`tgcloud`), подтягивает **аватарки** через Bot API (`getUserProfilePhotos` + `getFileContent`, кэш в `cache`, без утечки токена бота) и показывает **адаптивно замаскированный `@username`** (или `#xxx`, если username скрыт).
- **Музыка и звуки** — оркестровый «Jingle Bells» (`music.mp3`) + процедурные SFX (нож, тёрка, горошек, майонез, мяуканье, ёлка, Щелкунчик, подарок, ветер, звонок телефона, куранты) + `HapticFeedback`.

---

## 🚀 Как задеплоить к себе (Telegram Serverless / `tgcloud`)

### 1. Создай бота и получи токен Telegram Serverless
1. В [@BotFather](https://t.me/BotFather) создай нового бота (`/newbot`) и включи для него **Serverless** (см. https://core.telegram.org/bots/serverless).
2. Сохрани токен формата `app<APP_ID>:<SECRET>`.

### 2. Установи зависимости и войди в `tgcloud`
```bash
git clone https://github.com/Snak3GMS/olivier-3d-tg.git
cd olivier-3d-tg
npm install
npx tgcloud login
```
*(Либо передавай токен через переменную окружения `TGCLOUD_TOKEN=app<APP_ID>:<SECRET>` без `login`.)*

### 3. Укажи свой бот и URL
1. В [src-olivier/api.js](src-olivier/api.js) замени `YOUR_BOT_USERNAME` на username своего бота (для кнопки «В чат»).
2. В [src-olivier/i18n.js](src-olivier/i18n.js) и [src-olivier/index.html](src-olivier/index.html) замени `@YOUR_BOT_USERNAME` на username своего бота.
3. В [tgcloud/handlers/message.js](tgcloud/handlers/message.js) замени `https://app<APP_ID>.tgcloud.ai/` на URL своего приложения (его выведет `npx tgcloud push`).

### 4. Собери фронтенд, примени схему БД и задеплой
```bash
npm run build
npx tgcloud push
npx tgcloud migrate --yes
```

### 5. Укажи URL Mini App в @BotFather
Без этого не будут открываться ссылки `https://t.me/<YOUR_BOT_USERNAME>?startapp=olivier` и кнопка открытия в профиле бота (кнопка из `/start` в `handlers/message.js` работает и так):
1. Открой [@BotFather](https://t.me/BotFather) → `/mybots` → выбери своего бота → **Bot Settings** → **Configure Mini App** → **Enable Mini App**.
2. Вставь URL из вывода `tgcloud push` (например `https://app123456789.tgcloud.ai/`).
3. По желанию там же настрой **Menu Button** с этим же URL.

### 6. Локальный запуск фронтенда (без облака)
```bash
npm run dev
```

---

## 📁 Структура проекта

```text
olivier-3d-tg/
├── src-olivier/
│   ├── index.html      # Вёрстка, HUD, рейтинг
│   ├── main.js         # Сцена Three.js, этапы, управление, открытка, звонок бабушки
│   ├── meshes.js       # 3D-кухня, салатник, нож, тёрка, овощи, слои Шубы
│   ├── models.js       # GLTFLoader для CC0 моделей Kenney
│   ├── textures.js     # Процедурные текстуры, bumpMap, envMap, пламя, изморозь
│   ├── audio.js        # MP3-музыка + процедурные SFX и HapticFeedback
│   ├── i18n.js         # Локализация RU / EN
│   ├── state.js        # Состояние игры и очереди ингредиентов
│   ├── ui.js           # Обновление HUD, тостов, рейтинга с аватарками
│   ├── api.js          # Telegram WebApp мост и вызовы serverless endpoint'ов
│   └── public/
│       ├── models/     # CC0 3D-модели Kenney (.glb + Textures/colormap.png)
│       └── music.mp3   # Оптимизированный аудиофайл (564 KB)
├── tgcloud/
│   ├── schema.js                  # Таблица SQLite olivier_scores
│   ├── handlers/message.js        # Приветствие + кнопка запуска Mini App
│   └── endpoints/
│       ├── getOlivierScores.js    # Топ-20 + кэшированные аватарки и маскированные теги
│       └── submitOlivierScore.js  # Сохранение личного рекорда (verify initData)
├── vite.config.js
├── tgcloud.jsonc
└── package.json
```

---

## 🎨 Лицензии и авторы ассетов
- **3D-модели** (`holiday`, `food`, `pets`): [Kenney](https://kenney.nl/) — **CC0 1.0 Universal (Public Domain)**.
- **Музыка** (`music.mp3`): *«Jingle Bells»* — Kevin MacLeod ([incompetech.com](https://incompetech.com/)), **CC BY 3.0**.
- **Код игры**: MIT.
