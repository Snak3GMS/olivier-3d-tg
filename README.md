# 🥗 Olivier 3D — Telegram Mini App

**🇬🇧 English** · [🇷🇺 Русский](README.ru.md)

An interactive New Year 3D cooking mini-game for Telegram (Three.js + Telegram Serverless / `tgcloud`):

- **Two recipes:**
  - **🥗 Olivier Salad** — real 3D spatial knife slicing across 26 cross-section slices (clean 5 mm cuts or mid-body splits revealing flesh/yolk textures!), sweep-to-bowl mechanic, dodging-bowl pea pouring with mischievous cat Barsik, 67% Provansal mayo rings, RPM tachometer mixing, and moving garnish drop.
  - **🐟 Herring Under a Fur Coat (Shuba)** — herring is chopped with the chef knife while potato, carrot, beetroot, and egg are **grated on a 3D box grater** and stacked into flat visible layers inside the crystal bowl.
- **Endless mode (`♾`)** — unlocks after your first completed run (no countdown, no lost hearts).
- **Cozy interactive New Year kitchen** — warm wooden wall, frosted winter window with falling snow and flickering outdoor bonfire (**draw on the fogged glass with your finger** in the menu and finale!), candle, champagne flutes, sculpted Kenney CC0 3D models (tree, wreath, Nutcracker, snowman, presents, cat), and clickable easter eggs with unique sound effects.
- **Grandma phone call (`📞`)** — random mid-run event with a 5-second modifier (salt shower + bonus points, icy balcony cooling + blizzard, or golden turbo stir).
- **Polaroid postcard (`📸`)** — snapshots your live 3D salad from WebGL into a framed Polaroid PNG (`31.12.2026`, rank, score) ready to share or download.
- **i18n (`RU / EN`)** — auto-detects Telegram `language_code` (or browser locale) with a live `RU`/`EN` pill toggle.
- **Global leaderboard** — backed by SQLite (`tgcloud`), fetches **Telegram avatars** server-side via `getUserProfilePhotos` + `getFileContent` (cached in `cache`, never exposing the bot token), and displays **adaptively masked `@username` tags** (or `#xxx` when hidden).
- **Audio & haptics** — orchestrated *Jingle Bells* (`music.mp3`) plus procedural SFX (knife chop, grater, pea plink, mayo, meow, spruce rustle, Nutcracker clack, gift pop, snow wind, telephone ring, chimes) and `HapticFeedback`.

---

## 🚀 Deploy Your Own (Telegram Serverless / `tgcloud`)

### 1. Create a bot & enable Telegram Serverless
1. Open [@BotFather](https://t.me/BotFather), create a new bot (`/newbot`), and enable **Serverless** (see https://core.telegram.org/bots/serverless).
2. Save your CLI token (`app<APP_ID>:<SECRET>`).

### 2. Install dependencies & sign in
```bash
git clone https://github.com/Snak3GMS/olivier-3d-tg.git
cd olivier-3d-tg
npm install
npx tgcloud login
```
*(Or pass `TGCLOUD_TOKEN=app<APP_ID>:<SECRET>` as an environment variable without interactive login.)*

### 3. Configure your bot username & URL
1. Replace `YOUR_BOT_USERNAME` in [src-olivier/api.js](src-olivier/api.js) (share link).
2. Replace `@YOUR_BOT_USERNAME` in [src-olivier/i18n.js](src-olivier/i18n.js) and [src-olivier/index.html](src-olivier/index.html).
3. Replace `https://app<APP_ID>.tgcloud.ai/` in [tgcloud/handlers/message.js](tgcloud/handlers/message.js) with the URL printed by `npx tgcloud push`.

### 4. Build, deploy & migrate the database
```bash
npm run build
npx tgcloud push
npx tgcloud migrate --yes
```

### 5. Set the Mini App URL in @BotFather
Required for `https://t.me/<YOUR_BOT_USERNAME>?startapp=olivier` links and the profile launch button (the `/start` inline button in `handlers/message.js` works right away):
1. Open [@BotFather](https://t.me/BotFather) → `/mybots` → select your bot → **Bot Settings** → **Configure Mini App** → **Enable Mini App**.
2. Paste the deployed URL from `tgcloud push` (e.g. `https://app123456789.tgcloud.ai/`).
3. Optionally configure the **Menu Button** with the same URL.

### 6. Local frontend dev (without cloud)
```bash
npm run dev
```
Outside Telegram, high scores fall back to `localStorage`.

---

## 📁 Project Structure

```text
olivier-3d-tg/
├── src-olivier/
│   ├── index.html      # Layout, HUD, leaderboard modal
│   ├── main.js         # Three.js scene, stages, input, postcard, Grandma call
│   ├── meshes.js       # 3D kitchen, crystal bowl, knife, grater, veggies, Shuba layers
│   ├── models.js       # GLTFLoader for CC0 Kenney assets
│   ├── textures.js     # Procedural CanvasTextures, bumpMap, envMap, flame, frost
│   ├── audio.js        # MP3 soundtrack + procedural SFX & HapticFeedback
│   ├── i18n.js         # RU / EN localization
│   ├── state.js        # Game state & recipe queues
│   ├── ui.js           # HUD updates, toasts, avatar leaderboard
│   ├── api.js          # Telegram WebApp bridge & serverless calls
│   └── public/
│       ├── models/     # CC0 Kenney .glb models + Textures/colormap.png
│       └── music.mp3   # Optimized background track (564 KB)
├── tgcloud/
│   ├── schema.js                  # SQLite olivier_scores table
│   ├── handlers/message.js        # /start welcome + Mini App button
│   └── endpoints/
│       ├── getOlivierScores.js    # Top 20 + cached avatars & masked tags
│       └── submitOlivierScore.js  # Save personal best (verified initData)
├── vite.config.js
├── tgcloud.jsonc
└── package.json
```

---

## 🎨 Credits & Licenses
- **3D Models** (`holiday`, `food`, `pets`): [Kenney](https://kenney.nl/) — **CC0 1.0 Universal (Public Domain)**.
- **Music** (`music.mp3`): *"Jingle Bells"* by Kevin MacLeod ([incompetech.com](https://incompetech.com/)), **CC BY 3.0**.
- **Code**: MIT.
