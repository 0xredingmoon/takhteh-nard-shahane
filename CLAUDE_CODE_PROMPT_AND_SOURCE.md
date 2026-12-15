# تخته نرد شاهانه (Takhteh Nard Shahane) — پرامپت کامل و سورس پروژه برای Claude Code و استقرار روی GitHub Pages

> **راهنمای سریع استفاده برای شما:**
> 1. اگر فایل‌های عکس پوشه `src/assets/images/` را از این پروژه دانلود کرده‌اید، آن‌ها را در کنار این فایل در پوشه پروژه بگذارید و به Claude Code بگویید:
>    `Read CLAUDE_CODE_PROMPT_AND_SOURCE.md completely, scaffold all files verbatim, verify tests/build, and configure & deploy to GitHub Pages.`
> 2. اگر فقط همین یک فایل متنی را به Claude Code می‌دهید، در **بخش ۳** لیست دقیق تمام تصاویر و پرامپت ساخت آن‌ها آمده است تا دقیقاً با همین نام‌ها داخل `src/assets/images/` قرار گیرند.

---

## بخش ۱: پرامپت اصلی برای Claude Code (Master Prompt)

```text
You are a senior full-stack WebGL / React / TypeScript engineer.
Build and deploy "تخته نرد شاهانه (Takhteh Nard Shahane)" — a museum-grade, 100% SERVERLESS, photorealistic 3D Persian Backgammon web game designed specifically to run statically on GitHub Pages (ZERO backend server, ZERO Firebase, ZERO paid APIs).

### Core Product & Engineering Requirements (Do NOT compromise on any item)
1. **100% Serverless & GitHub Pages Ready**:
   - Pure static Vite + React + TypeScript + Tailwind CSS v4 + Three.js SPA.
   - `vite.config.ts` MUST set `base: "./"` so all JS/CSS/image paths resolve cleanly on `https://<user>.github.io/<repo>/`.
   - Include `.github/workflows/deploy.yml` using official GitHub Actions (`actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4`) running unit tests, `tsc --noEmit`, and `vite build` before deploying `./dist`.
   - Online multiplayer & friends MUST work 100% peer-to-peer without any custom server:
     - `src/game/onlineClient.ts`: Host-authoritative PeerJS WebRTC DataChannel rooms + same-browser `BroadcastChannel` instant testing + shareable `?room=CODE` invite links + automatic local persistence.
     - `src/game/friendsClient.ts`: Serverless P2P Friends system with unique shareable Friend Code (e.g. `NRD-XXXX`), persistent `localStorage` friends list, live online presence ping via PeerJS, incoming/outgoing match invites with Accept/Decline notifications that automatically launch both players into the same P2P match room.

2. **Photorealistic 3D Persian Backgammon Board (Three.js + PBR)**:
   - Mounted once via `useEffect(..., [])` with React props bridged through `useRef` (never tear down WebGL on state updates).
   - Includes Software-WebGL detection (`isSoftwareGl`) with `afterDraw()` frame pacing so headless browsers and lower-end GPUs stay smooth.
   - **Handmade Iranian Tabriz Silk & Wool Carpet** underneath the cabinet (`PERSIAN_SILK_CARPET_IMG`) with derived fabric bump/roughness + soft feathered rounded-rect ambient occlusion contact shadow over warm oiled parlor wood.
   - **3D Hand-Rubbed Iranian Walnut Burl Cabinet**: Multi-part thick beveled solid walnut walls, stepped inner cabinet molding ledge, recessed bear-off trough, raised central walnut bar with folding seam groove, 4 slim hammered antique-bronze L-bracket corner wraps, 2 multi-part 3D hammered antique-bronze hinges with screws, etched Persian/English point numbers along top/bottom rails, and 8 baked inner-wall Ambient Occlusion strips inside both halves.
   - **Book-Matched Persepolis Walnut Floor**: Split cleanly into Left & Right cavity planes with aspect-corrected centered UVs (`0.63 x 1.0`) so the inlaid golden-walnut 12-petal Persepolis lotus medallion stays 100% circular on both halves.
   - **24 True 3D Wood-Grain Marquetry Triangles**: `ExtrudeGeometry` with normalized lengthwise UVs + mahogany & golden-boxwood veneers + derived wood-pore bump & roughness maps.
   - **30 Lathe-Turned Carved Lotus Checkers**: Ivory & Ebony carved Persian rosettes with derived relief bump/roughness maps, smooth parabolic 3D arc movement animation, lifting hover on selection, and pulsing golden rings + destination pip badges.
   - **Museum-Grade Luxury Rounded Persian Camel-Bone 3D Dice**:
     - High-segment `RoundedBoxGeometry(0.84, 0.84, 0.84, 8, 0.84 * 0.13)` paired with flush `0.74 * 0.84` face plates whose outer 5.5% perimeter alpha-feathers invisibly into the curved bone bevel (zero visible seams or corner clipping).
     - Analytically computed **Concave Hemispherical Bowl NormalMaps** + glossy enamel roughness maps for every drilled pip (crimson-garnet + Persian gold-leaf collar on 1-pip; deep obsidian ink on 2-6; warm antique camel-bone clearcoat 1.0).
     - Full 3D ballistic throw physics from outer rail inward, wall rebounds, die-to-die collision repulsion, golden landing dust sparks, and smooth slerp onto the exact rolled face.
   - **Camera System**: Responsive auto-framing across Desktop, Mobile Landscape, and Mobile Portrait + 1-tap 3D Perspective / Top-Down Camera Toggle.

3. **Real Physical Acoustic Sound Engine (Web Audio API — ZERO synthetic sine beeps)**:
   - `src/game/sound.ts` uses a real 135ms procedural wooden-parlor `ConvolverNode` impulse response + master `DynamicsCompressorNode`.
   - Pure short broadband micro-impulses (1.5-5ms) shaped through multi-band walnut-box & ivory-bone resonant bandpass filters:
     - Exponentially accelerating double-die bounce chatter (`taka-tak-tik-tik-trrr`) + midair bone-on-bone clink + wall rebound thuds.
     - Satin wood checker slide + weighted drop + crisp double-clack blot hit.

4. **Complete Official Backgammon Rules Engine (Pure & Unit-Tested)**:
   - `src/game/backgammon.ts` + 14 passing `node:test` unit tests in `src/game/backgammon.test.ts`:
     - Opening roll with automatic tie reroll.
     - **Strict Single-Roll-Per-Turn Lock** (`rolledTurnId === turnId`) so a player can NEVER roll twice in one turn.
     - Official compulsory-move rules: must use BOTH dice if any legal 2-move sequence exists; if only one die can be played, MUST play the higher die.
     - Mandatory bar re-entry before moving any board checker.
     - Exact & overshoot bearing-off from highest occupied home point.
     - Doubles (4 moves), Undo within turn, Swap dice order, 1-tap chained multi-die destination moves (`getCombinedTargetsFrom`).
     - Official Doubling Cube + **Crawford Rule** (locks cube for one game when a player reaches `targetScore - 1`) + Gammon (مارس x2) & Backgammon (سیاه مارس x3) + Resign Round / Resign Match.
     - 30-second turn countdown timer with auto-roll/auto-move timeout handling.
     - Smart heuristic AI opponent (`src/game/bot.ts`) with Easy/Medium/Hard difficulty.

5. **Bilingual Persian (fa, default RTL) + English (en) & Mobile Focus UX**:
   - `Lalezar` display font + `Vazirmatn` Persian UI font loaded via Google Fonts in `index.html`.
   - **Mobile Landscape Zero-Margin Focus Mode**: Left compact control rail (scores, timer, undo/swap, 1-tap Quick Banter کل‌کل emoji buttons, sticker drawer, fullscreen & 3D/Top toggle) + full-height edge-to-edge 3D board.
   - **Mobile Portrait Mode**: Clean 44px single-line top bar + full-width 3D board + bottom quick-action & banter strip + dismissible Rotate-to-Landscape & Fullscreen prompt overlay (`RotatePromptOverlay.tsx`).
   - **Interactive Banter & Sticker Packs**: 3 Persian packs (قهوه‌خانه، کل‌کل نرد، تاج و خاتم) with floating animated reactions synced live over PeerJS!

### Execution Steps for Claude Code
1. Create every file listed in **Section 4** verbatim at its exact path.
2. Ensure all 15 image files (or the 12 active images listed in **Section 3**) exist in `src/assets/images/` with exact matching filenames.
3. Run:
   - `npm install`
   - `npx --yes tsx --test src/game/backgammon.test.ts` (verify 14/14 tests pass)
   - `npm run lint` (verify 0 TypeScript errors)
   - `npm run build` (verify clean static output in `dist/` including `dist/src/assets/images/`)
4. Initialize Git & deploy to GitHub Pages:
   - `git init && git add . && git commit -m "Initial release: Takhteh Nard Shahane 3D Serverless Backgammon"`
   - Create GitHub repo (e.g. via `gh repo create takhteh-nard-shahane --public --source=. --remote=origin --push`)
   - Enable GitHub Pages with Source = **GitHub Actions** (`gh api -X POST repos/:owner/:repo/pages -f build_type=workflow` or via GitHub Repo Settings -> Pages -> Source: GitHub Actions).
   - Verify the deployed GitHub Pages URL opens with zero console errors, all 3D textures loaded, and P2P room/friend links working.
```

---

## بخش ۲: ساختار فایل‌های پروژه

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml                  # استقرار خودکار روی GitHub Pages
├── index.html                          # فونت‌های فارسی Lalezar/Vazirmatn و متادیتا
├── package.json                        # وابستگی‌های کاملاً بدون سرور (Vite + React + Three + PeerJS)
├── tsconfig.json
├── vite.config.ts                      # تنظیم base: "./" و کپی خودکار دارایی‌ها برای GitHub Pages
└── src/
    ├── main.tsx
    ├── index.css                       # Tailwind v4 + تنظیمات موبایل و RTL
    ├── App.tsx                         # شل اصلی بازی، حالت موبایل افقی/عمودی، تایمر، کل‌کل و اتصال P2P
    ├── assets/images/                  # تصاویر بافت واقعی چوب گردو، فرش تبریز، مهره‌ها و استیکرها
    ├── game/
    │   ├── types.ts                    # تایپ‌های اصلی بازی و مچ
    │   ├── protocol.ts                 # پروتکل پیام‌های WebRTC P2P
    │   ├── i18n.ts                     # دوزبانه فارسی (پیش‌فرض RTL) و انگلیسی + ارقام فارسی
    │   ├── backgammon.ts               # موتور کامل قوانین رسمی تخته نرد + کرافورد + قفل یک‌بار تاس
    │   ├── backgammon.test.ts          # ۱۴ تست واحد خودکار قوانین رسمی (node:test)
    │   ├── bot.ts                      # هوش مصنوعی ۳ سطحی (آسان / متوسط / استاد)
    │   ├── pbrMaterials.ts             # تولید خودکار Bump/Roughness از عکس + تاس استخوانی با NormalMap گود
    │   ├── sound.ts                    # موتور صدای آکوستیک واقعی با ConvolverNode اتاق چوبی
    │   ├── stickers.ts                 # پک‌های استیکر، ری‌اکشن‌های سریع و اکسپورت بافت‌ها
    │   ├── onlineClient.ts             # مولتی‌پلیر آنلاین بدون سرور (PeerJS + BroadcastChannel)
    │   └── friendsClient.ts            # سیستم دوستان، وضعیت آنلاین و دعوت بازی بدون سرور (PeerJS)
    └── components/
        ├── BackgammonBoard3D.tsx       # موتور سه‌بعدی Three.js تخته، فرش، مهره، تاس فیزیکی و دوربین
        ├── TitleScreen.tsx             # صفحه شروع شاهانه + ورود به اتاق + ساخت بازی دوستانه
        ├── FriendsModal.tsx            # مودال مدیریت دوستان، کد دوستی و ارسال/قبول دعوت بازی
        ├── GameModals.tsx              # مودال تنظیمات، تم تخته، پیشنهاد داو، قوانین و پایان دست/بازی
        ├── ReactionOverlay.tsx         # انیمیشن شناور ری‌اکشن‌ها و استیکرهای کل‌کل روی صفحه
        ├── StickerDrawer.tsx           # کشوی انتخاب ۳ پک استیکر
        ├── StickerArt.tsx              # آرت وکتور SVG اختصاصی استیکرهای سنتی
        └── RotatePromptOverlay.tsx     # راهنمای چرخش گوشی به حالت افقی و دکمه تمام‌صفحه در موبایل
```

---

## بخش ۳: لیست دارایی‌های تصویری (`src/assets/images/`) و پرامپت ساخت آن‌ها

> **نکته:** اگر پوشه `src/assets/images/` را مستقیماً همراه سورس کپی کرده‌اید، نیازی به تولید مجدد نیست. در غیر این صورت، تصاویر زیر باید دقیقاً با همین نام‌ها داخل `src/assets/images/` قرار گیرند:

| نام دقیق فایل در `src/assets/images/` | کاربرد در بازی | پرامپت تولید تصویر (در صورت نبود فایل) |
|---|---|---|
| `iranian_walnut_burl_1797299464745.jpg` | بافت چوب گردوی بدنه و دیواره‌های سه‌بعدی تخته | Ultra-high-resolution seamless flat top-down macro photograph of hand-rubbed antique Iranian walnut burl wood lumber, rich warm chocolate and amber cathedral swirling grain, visible wood pores, subtle French-polish satin sheen, even studio lighting, no text, no borders (1:1) |
| `walnut_inlay_floor_1797299480806.jpg` | کف داخل تخته (چوب گردو با گل نیلوفر تخت‌جمشید) | Top-down flat orthogonal photograph of book-matched dark Iranian walnut burl wooden backgammon playing surface with a single centered circular 12-petal Persepolis lotus rosette medallion finely inlaid in golden honey walnut wood and subtle antique brass outline, natural wood pores, even diffused lighting, no triangles, no text (1:1) |
| `persian_silk_carpet_1797299592359.jpg` | فرش دست‌باف ایرانی تبریز زیر تخته نرد | Ultra-sharp top-down orthogonal studio photograph of an authentic handmade Persian Tabriz silk and wool carpet in rich crimson red, royal indigo, and warm ivory Shah Abbasi floral medallions with ornate geometric border and delicate woven fringes on warm dark oak floorboards, crisp woven knots, natural warm daylight (16:9) |
| `veneer_mahogany_grain_1797297546487.jpg` | روکش چوب ماهون خانه‌های تیره (مثلث‌ها) | Seamless vertical wood grain macro photograph of rich reddish-brown Iranian mahogany walnut wood veneer, lengthwise straight cathedral fibers, fine wood pores, satin lacquer finish, even lighting (1:1) |
| `veneer_maple_ivory_1797297547229.jpg` | روکش چوب افرا/شمشاد خانه‌های روشن (مثلث‌ها) | Seamless vertical wood grain macro photograph of warm honey-cream Iranian boxwood and figured maple veneer, fine vertical wood fibers, subtle golden grain, satin finish, even lighting (1:1) |
| `checker_ivory_real_1797297527839.jpg` | طرح حکاکی‌شده روی مهره‌های عاجی سفید | Top-down macro studio photograph of a single round carved antique ivory-bone Persian backgammon checker disc featuring a delicate relief-carved 12-petal Persepolis lotus rosette in the center with concentric turned outer rim rings, warm cream ivory patina, soft even top lighting (1:1) |
| `checker_ebony_real_1797297526626.jpg` | طرح حکاکی‌شده روی مهره‌های آبنوس تیره | Top-down macro studio photograph of a single round carved dark walnut-ebony wooden Persian backgammon checker disc with an inlaid antique bronze-gold Persepolis lotus medallion in the center and turned beveled wooden outer rim, rich dark wood grain, soft studio lighting (1:1) |
| `title_khatam_bg_1797277951139.jpg` | پس‌زمینه صفحه شروع (خاتم‌کاری ایرانی) | Atmospheric luxury dark Persian khatam-kari marquetry geometric background in deep emerald, antique walnut, and subtle hammered gold star inlays, soft warm lantern vignette, clean editorial composition, no text (16:9) |
| `sticker_chay_1797277953529.jpg` | استیکر «چایی دم کشید!» | Charming Persian miniature-inspired digital sticker illustration of a steaming glass of Persian black tea in a golden estekan with sugar cubes on a turquoise saucer, warm glowing rim, clean dark background (1:1) |
| `sticker_dice_king_1797277953004.jpg` | استیکر «سلطان جفت شش!» | Expressive illustrated sticker of two golden ivory dice showing double sixes wearing a miniature Persian royal crown with golden sparkles, rich jewel tones, clean dark background (1:1) |
| `sticker_tea_master_1797277953918.jpg` | استیکر «استاد تخته‌ام!» | Playful warm Persian teahouse master character with traditional mustache smiling confidently while holding ivory dice, stylized illustrated sticker art, dark teal background (1:1) |
| `sticker_shocked_cat_1797277955805.jpg` | استیکر «وای زدی منو!» | Hilarious stylized Persian fluffy cat with wide shocked eyes staring at a knocked-over backgammon checker, vibrant illustrated sticker art, warm crimson accent, dark background (1:1) |

*(فایل‌های قدیمی `wood_walnut_texture_1797277953855.jpg`، `persepolis_board_wood_1797297136791.jpg` و `persepolis_table_bg_1797297137620.jpg` فقط در `stickers.ts` اکسپورت شده‌اند؛ در صورت نبود، می‌توانید در `src/game/stickers.ts` آن‌ها را به همان `iranianWalnutBurl` و `persianSilkCarpet` ارجاع دهید.)*

---

## بخش ۴: سورس کامل تمام فایل‌های پروژه (Verbatim Complete Source Code)

### `package.json`
```json
{
  "name": "takhteh-nard-shahane",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "test": "npx --yes tsx --test src/game/backgammon.test.ts",
    "lint": "tsc --noEmit",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "@types/three": "^0.187.0",
    "@vitejs/plugin-react": "^6.1.1",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "peerjs": "^1.5.5",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "three": "^0.187.0",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^5.8.2"
  }
}
```

---

### `index.html`
```html
<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <title>تخته نرد شاهانه | بازی آنلاین دو نفره</title>
    <meta name="description" content="بازی کامل تخته نرد آنلاین دو نفره با قوانین دقیق، حریف هوشمند، طراحی موبایل‌محور و پک‌های استیکر و ری‌اکشن اختصاصی" />
    <meta property="og:title" content="تخته نرد شاهانه | بازی آنلاین دو نفره" />
    <meta property="og:description" content="بازی کامل تخته نرد آنلاین دو نفره با قوانین دقیق، حریف هوشمند، طراحی موبایل‌محور و پک‌های استیکر و ری‌اکشن اختصاصی" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#0D1F1A" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Lalezar&family=Vazirmatn:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  </head>
  <body class="bg-[#0B1714] text-[#F5EFE6] antialiased selection:bg-amber-500/30 selection:text-amber-100 overflow-hidden">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist"]
}
```

---

### `vite.config.ts`
```ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
```

---

### `.github/workflows/deploy.yml`
```yaml
name: Deploy Takhteh Nard Shahane to GitHub Pages

on:
  push:
    branches: ['main']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm install

      - name: Run Backgammon rules unit tests
        run: npx --yes tsx --test src/game/backgammon.test.ts

      - name: Typecheck
        run: npm run lint

      - name: Build static bundle for GitHub Pages
        run: npm run build

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

---

### `src/index.css`
```css
@import "tailwindcss";

@layer base {
  :root {
    --font-sans: "Vazirmatn", system-ui, -apple-system, sans-serif;
    --font-display: "Lalezar", "Vazirmatn", system-ui, sans-serif;
  }

  html,
  body,
  #root {
    height: 100%;
    height: 100dvh;
    width: 100%;
    margin: 0;
    padding: 0;
    font-family: var(--font-sans);
    -webkit-tap-highlight-color: transparent;
    overscroll-behavior: none;
  }
}

.font-display {
  font-family: var(--font-display);
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

@keyframes dice-tumble {
  0% {
    transform: translateY(-8px) rotate(-18deg) scale(0.92);
  }
  30% {
    transform: translateY(3px) rotate(14deg) scale(1.06);
  }
  65% {
    transform: translateY(-4px) rotate(-8deg) scale(0.98);
  }
  100% {
    transform: translateY(0) rotate(0deg) scale(1);
  }
}

@keyframes sticker-pop {
  0% {
    opacity: 0;
    transform: scale(0.45) translateY(24px) rotate(-6deg);
  }
  45% {
    opacity: 1;
    transform: scale(1.08) translateY(-4px) rotate(2deg);
  }
  70% {
    transform: scale(0.97) translateY(0) rotate(-1deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0) rotate(0deg);
  }
}

@keyframes float-up-reaction {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.75);
  }
  18% {
    opacity: 1;
    transform: translateY(0) scale(1.04);
  }
  80% {
    opacity: 1;
    transform: translateY(-18px) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-34px) scale(0.92);
  }
}

@keyframes beacon-pulse {
  0%, 100% {
    opacity: 0.72;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

.animate-dice-tumble {
  animation: dice-tumble 0.34s cubic-bezier(0.16, 1, 0.3, 1);
}

.animate-sticker-pop {
  animation: sticker-pop 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.animate-float-reaction {
  animation: float-up-reaction 2.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.animate-beacon {
  animation: beacon-pulse 1.4s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-dice-tumble,
  .animate-sticker-pop,
  .animate-float-reaction,
  .animate-beacon {
    animation: none !important;
  }
}
```

---

### `src/main.tsx`
```tsx
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
```

---

### `src/App.tsx`
```tsx
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Box,
  Check,
  Clock,
  Dices,
  LogOut,
  Maximize2,
  Minimize2,
  Pause,
  SmilePlus,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BackgammonBoard3D,
  type CameraPreset,
} from './components/BackgammonBoard3D';
import { FriendsModal, type SocialTab } from './components/FriendsModal';
import {
  DoubleOfferModal,
  OutcomeModal,
  PauseSettingsModal,
} from './components/GameModals';
import { ReactionOverlay } from './components/ReactionOverlay';
import { RotatePromptOverlay } from './components/RotatePromptOverlay';
import { StickerDrawer } from './components/StickerDrawer';
import { TitleScreen } from './components/TitleScreen';
import {
  applyMove,
  applyOpeningRoll,
  applyRollDice,
  barIndexOf,
  canConfirmTurn,
  canOfferDouble,
  confirmTurn,
  createInitialMatch,
  createNextRound,
  getCombinedTargetsFrom,
  getMaxLegalMoves,
  getPipCount,
  offIndexOf,
  offerDouble,
  opponentOf,
  resignRound,
  respondToDouble,
  rollDieRandom,
  swapDiceOrder,
  undoLastMove,
  type TargetMoveChain,
} from './game/backgammon';
import { chooseBotTurn, shouldBotAcceptDouble } from './game/bot';
import {
  getOrCreateMyFriendCode,
  loadPendingFriendRequests,
  loadSavedFriends,
  normalizeFriendCode,
  saveFriendsList,
  savePendingFriendRequests,
  ServerlessFriendsClient,
  type FriendRecord,
  type IncomingFriendRequest,
  type IncomingGameInvite,
} from './game/friendsClient';
import { formatNum, TRANSLATIONS, type Lang } from './game/i18n';
import { ServerlessOnlineClient } from './game/onlineClient';
import type { RoomSnapshot, ServerMessage } from './game/protocol';
import { soundEngine } from './game/sound';
import {
  CHECKER_EBONY_IMG,
  CHECKER_IVORY_IMG,
  QUICK_REACTIONS,
} from './game/stickers';
import type {
  BoardTheme,
  BotDifficulty,
  GameMode,
  MatchState,
  MoveStep,
  PlayerColor,
  ReactionPayload,
} from './game/types';

type ScreenState = 'title' | 'playing';

function formatClock(sec: number, lang: Lang): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  const raw = `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  return formatNum(raw, lang);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('tn_lang');
    return saved === 'en' ? 'en' : 'fa';
  });
  const [theme, setTheme] = useState<BoardTheme>(() => {
    const saved = localStorage.getItem('tn_theme');
    return saved === 'emerald' || saved === 'marble' ? saved : 'cyrus';
  });
  const [muted, setMuted] = useState<boolean>(() => {
    const saved = localStorage.getItem('tn_muted') === '1';
    soundEngine.muted = saved;
    return saved;
  });
  const [autoConfirm, setAutoConfirm] = useState<boolean>(() => {
    return localStorage.getItem('tn_autoconfirm') === '1';
  });
  const [turnTimeLimit, setTurnTimeLimit] = useState<number>(() => {
    const raw = localStorage.getItem('tn_turn_timer');
    if (raw === null) return 30;
    const saved = Number(raw);
    return saved === 0 || saved === 30 || saved === 45 ? saved : 30;
  });
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('tn_name') ?? '';
  });

  const [screen, setScreen] = useState<ScreenState>('title');
  const [mode, setMode] = useState<GameMode>('bot');
  const [targetScore, setTargetScore] = useState<number>(3);
  const [difficulty, setDifficulty] = useState<BotDifficulty>('medium');
  const [match, setMatch] = useState<MatchState>(() => createInitialMatch(3));
  const [selectedFrom, setSelectedFrom] = useState<number | null>(null);
  const [diceRolling, setDiceRolling] = useState(false);
  const [rollTriggerKey, setRollTriggerKey] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('3d');
  const [paused, setPaused] = useState(false);
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState(false);
  const [reactions, setReactions] = useState<ReactionPayload[]>([]);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number>(30);
  const [timeoutNotice, setTimeoutNotice] = useState<boolean>(false);

  // Mobile Orientation & Fullscreen UX state
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [portraitDismissed, setPortraitDismissed] = useState<boolean>(false);

  // Serverless P2P Friends, Invites & Online Room state
  const [myFriendCode] = useState<string>(() => getOrCreateMyFriendCode());
  const [friends, setFriends] = useState<FriendRecord[]>(() =>
    loadSavedFriends()
  );
  const [onlineMap, setOnlineMap] = useState<Record<string, boolean>>({});
  const [friendRequests, setFriendRequests] = useState<IncomingFriendRequest[]>(
    () => loadPendingFriendRequests()
  );
  const [gameInvites, setGameInvites] = useState<IncomingGameInvite[]>([]);
  const [onlineLobbyOpen, setOnlineLobbyOpen] = useState(false);
  const [socialModalTab, setSocialModalTab] = useState<SocialTab>('friends');
  const [initialRoomParam, setInitialRoomParam] = useState('');
  const [initialAddFriendParam, setInitialAddFriendParam] = useState('');
  const [invitedFriendName, setInvitedFriendName] = useState<string | null>(
    null
  );
  const [connStatus, setConnStatus] = useState<
    'idle' | 'connecting' | 'connected' | 'disconnected'
  >('idle');
  const [onlineRoom, setOnlineRoom] = useState<RoomSnapshot | null>(null);
  const [myOnlineColor, setMyOnlineColor] = useState<PlayerColor>('white');
  const [onlineError, setOnlineError] = useState<string | null>(null);

  const onlineClientRef = useRef<ServerlessOnlineClient | null>(null);
  const friendsClientRef = useRef<ServerlessFriendsClient | null>(null);
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const friendsRef = useRef(friends);
  friendsRef.current = friends;
  const botTimersRef = useRef<number[]>([]);
  const lastMoveSeqRef = useRef<number>(0);
  // Ironclad ref lock preventing ANY double-roll on rapid clicks or stale state
  const rolledTurnIdRef = useRef<number>(-1);
  const timeoutHandledTurnRef = useRef<number>(-1);

  const t = TRANSLATIONS[lang];
  const pendingRequestsCount = friendRequests.length + gameInvites.length;

  const isMobilePortrait = viewport.w < viewport.h && viewport.w < 768;
  const isMobileLandscape = viewport.w > viewport.h && viewport.h <= 520;
  const showRotatePrompt =
    screen === 'playing' && isMobilePortrait && !portraitDismissed;

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    localStorage.setItem('tn_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('tn_theme', theme);
  }, [theme]);

  useEffect(() => {
    soundEngine.muted = muted;
    localStorage.setItem('tn_muted', muted ? '1' : '0');
  }, [muted]);

  useEffect(() => {
    localStorage.setItem('tn_autoconfirm', autoConfirm ? '1' : '0');
  }, [autoConfirm]);

  useEffect(() => {
    localStorage.setItem('tn_turn_timer', String(turnTimeLimit));
    setTurnSecondsLeft(turnTimeLimit);
  }, [turnTimeLimit]);

  useEffect(() => {
    localStorage.setItem('tn_name', playerName);
  }, [playerName]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Some iOS mobile browsers disallow programmatic fullscreen; fail gracefully
    }
  }, []);

  const enterFullscreenLandscape = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      }
      const orientation = window.screen?.orientation as
        | (ScreenOrientation & { lock?: (mode: string) => Promise<void> })
        | undefined;
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
      }
    } catch {
      // Orientation lock is only supported on Android Chrome/PWA fullscreen
    } finally {
      setPortraitDismissed(true);
    }
  }, []);

  const pushReaction = useCallback((payload: ReactionPayload) => {
    soundEngine.playReaction();
    setReactions((prev) => [...prev.slice(-3), payload]);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== payload.id));
    }, 2700);
  }, []);

  const clearBotTimers = useCallback(() => {
    for (const id of botTimersRef.current) {
      window.clearTimeout(id);
    }
    botTimersRef.current = [];
  }, []);

  const triggerDiceAnimation = useCallback(() => {
    soundEngine.playDiceRoll();
    setRollTriggerKey((k) => k + 1);
    setDiceRolling(true);
    window.setTimeout(() => setDiceRolling(false), 680);
  }, []);

  // Persist friends & pending requests
  useEffect(() => {
    saveFriendsList(friends);
  }, [friends]);

  useEffect(() => {
    savePendingFriendRequests(friendRequests);
  }, [friendRequests]);

  // Mount persistent serverless P2P Friends & Invites listener
  useEffect(() => {
    const client = new ServerlessFriendsClient(
      myFriendCode,
      () => playerNameRef.current.trim() || `بازیکن ${myFriendCode.slice(-3)}`,
      {
        onPresenceUpdate: (code, online, name) => {
          setOnlineMap((prev) =>
            prev[code] === online ? prev : { ...prev, [code]: online }
          );
          if (name) {
            setFriends((prev) =>
              prev.map((f) =>
                f.code === code ? { ...f, name, lastSeen: Date.now() } : f
              )
            );
          }
        },
        onIncomingFriendRequest: (req) => {
          soundEngine.playInviteChime();
          setFriendRequests((prev) => {
            if (prev.some((r) => r.fromCode === req.fromCode)) return prev;
            return [req, ...prev];
          });
        },
        onFriendAccepted: (friend) => {
          soundEngine.playInviteChime();
          setFriends((prev) => {
            const exists = prev.find((f) => f.code === friend.code);
            if (exists) {
              return prev.map((f) =>
                f.code === friend.code ? { ...f, name: friend.name } : f
              );
            }
            return [friend, ...prev];
          });
          setOnlineMap((prev) => ({ ...prev, [friend.code]: true }));
        },
        onIncomingGameInvite: (invite) => {
          soundEngine.playInviteChime();
          setGameInvites((prev) => [
            invite,
            ...prev.filter((i) => i.fromCode !== invite.fromCode),
          ]);
        },
      }
    );
    friendsClientRef.current = client;

    // Initial & periodic presence check for saved friends
    const pingAll = () => {
      const codes = friendsRef.current.map((f) => f.code);
      if (codes.length > 0) client.pingFriends(codes);
    };
    const initTimer = window.setTimeout(pingAll, 1400);
    const intervalId = window.setInterval(pingAll, 22000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
      client.destroy();
      friendsClientRef.current = null;
    };
  }, [myFriendCode]);

  const startFreshOfflineMatch = useCallback(
    (nextMode: 'bot' | 'local', pts = targetScore) => {
      clearBotTimers();
      setMode(nextMode);
      setPaused(false);
      setStickerDrawerOpen(false);
      setSelectedFrom(null);
      setTimeoutNotice(false);
      rolledTurnIdRef.current = -1;
      timeoutHandledTurnRef.current = -1;

      let initial = createInitialMatch(pts);
      let w = rollDieRandom();
      let b = rollDieRandom();
      while (w === b) {
        w = rollDieRandom();
        b = rollDieRandom();
      }
      initial = applyOpeningRoll(initial, w, b);
      lastMoveSeqRef.current = initial.moveSeq;
      rolledTurnIdRef.current = initial.rolledTurnId;
      setMatch(initial);
      setTurnSecondsLeft(turnTimeLimit);
      setScreen('playing');
      triggerDiceAnimation();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [clearBotTimers, targetScore, turnTimeLimit, triggerDiceAnimation]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const addParam = params.get('add');
    if (addParam) {
      const cleaned = normalizeFriendCode(addParam);
      if (cleaned.length === 6 && cleaned !== myFriendCode) {
        setInitialAddFriendParam(cleaned);
        setSocialModalTab('friends');
        setOnlineLobbyOpen(true);
        return;
      }
    }
    const roomParam = params.get('room');
    if (roomParam) {
      setInitialRoomParam(roomParam);
      setSocialModalTab('room');
      setOnlineLobbyOpen(true);
      return;
    }
    if (params.get('autostart') === '1') {
      setPortraitDismissed(true);
      startFreshOfflineMatch('bot', 3);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (screen === 'title') {
      document.body.dataset.state = 'title';
    } else if (match.phase === 'match_over') {
      document.body.dataset.state = 'gameover';
    } else if (paused) {
      document.body.dataset.state = 'paused';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screen, match.phase, paused]);

  const handleServerMessage = useCallback(
    (msg: ServerMessage) => {
      if (msg.type === 'error') {
        setOnlineError(msg.message);
        return;
      }

      if (msg.type === 'reaction') {
        pushReaction(msg.reaction);
        return;
      }

      if (msg.type === 'room_joined' || msg.type === 'room_updated') {
        setOnlineError(null);
        setOnlineRoom(msg.room);
        if (msg.type === 'room_joined') {
          setMyOnlineColor(msg.yourColor);
        }

        if (msg.room.status === 'playing') {
          setOnlineLobbyOpen(false);
          setMode('online');
          setScreen('playing');
          setSelectedFrom(null);

          const nextMatch = msg.room.match;
          rolledTurnIdRef.current = nextMatch.rolledTurnId;
          if (nextMatch.moveSeq !== lastMoveSeqRef.current) {
            lastMoveSeqRef.current = nextMatch.moveSeq;
            if (nextMatch.lastMove?.isHit) soundEngine.playHit();
            else {
              soundEngine.playMove(
                nextMatch.lastMove?.to === 0 || nextMatch.lastMove?.to === 25
              );
            }
          }
          setMatch((prev) => {
            if (prev.phase === 'rolling' && nextMatch.phase === 'moving') {
              triggerDiceAnimation();
            }
            if (
              prev.phase !== 'round_over' &&
              prev.phase !== 'match_over' &&
              (nextMatch.phase === 'round_over' ||
                nextMatch.phase === 'match_over')
            ) {
              soundEngine.playGameEnd(
                nextMatch.lastRoundResult?.winner ===
                  (msg.type === 'room_joined' ? msg.yourColor : myOnlineColor)
              );
            }
            return nextMatch;
          });
        }
      }
    },
    [myOnlineColor, pushReaction, triggerDiceAnimation]
  );

  const ensureOnlineClient = useCallback(() => {
    if (!onlineClientRef.current) {
      onlineClientRef.current = new ServerlessOnlineClient(
        handleServerMessage,
        setConnStatus
      );
    }
    return onlineClientRef.current;
  }, [handleServerMessage]);

  // Social / Friends Handlers (100% serverless PeerJS + BroadcastChannel)
  const handleAddFriend = useCallback(
    (rawCode: string): Promise<'sent' | 'saved' | 'invalid'> => {
      const code = normalizeFriendCode(rawCode);
      if (code.length < 6 || code === myFriendCode) {
        return Promise.resolve('invalid');
      }
      setFriends((prev) => {
        if (prev.some((f) => f.code === code)) return prev;
        return [
          {
            code,
            name: `${lang === 'fa' ? 'دوست' : 'Friend'} #${code.slice(-3)}`,
            addedAt: Date.now(),
          },
          ...prev,
        ];
      });
      return new Promise((resolve) => {
        const client = friendsClientRef.current;
        if (!client) {
          resolve('saved');
          return;
        }
        client.sendFriendRequest(code, (deliveredOnline) => {
          if (deliveredOnline) {
            setOnlineMap((prev) => ({ ...prev, [code]: true }));
            resolve('sent');
          } else {
            resolve('saved');
          }
        });
      });
    },
    [lang, myFriendCode]
  );

  const handleRemoveFriend = useCallback((code: string) => {
    setFriends((prev) => prev.filter((f) => f.code !== code));
  }, []);

  const handleRefreshOnline = useCallback(() => {
    const codes = friendsRef.current.map((f) => f.code);
    if (codes.length > 0) {
      friendsClientRef.current?.pingFriends(codes);
    }
  }, []);

  const handleInviteFriend = useCallback(
    (friend: FriendRecord) => {
      const client = ensureOnlineClient();
      setOnlineError(null);
      setInvitedFriendName(friend.name);
      const roomCode = client.createRoom(
        playerNameRef.current.trim() || t.player1,
        targetScore
      );
      friendsClientRef.current?.sendGameInvite(
        friend.code,
        roomCode,
        targetScore
      );
    },
    [ensureOnlineClient, t.player1, targetScore]
  );

  const handleAcceptFriendRequest = useCallback((req: IncomingFriendRequest) => {
    setFriendRequests((prev) => prev.filter((r) => r.id !== req.id));
    setFriends((prev) => {
      const exists = prev.find((f) => f.code === req.fromCode);
      if (exists) {
        return prev.map((f) =>
          f.code === req.fromCode ? { ...f, name: req.fromName } : f
        );
      }
      return [
        {
          code: req.fromCode,
          name: req.fromName,
          addedAt: Date.now(),
          lastSeen: Date.now(),
        },
        ...prev,
      ];
    });
    setOnlineMap((prev) => ({ ...prev, [req.fromCode]: true }));
    friendsClientRef.current?.acceptFriendRequest(req.fromCode);
  }, []);

  const handleDeclineFriendRequest = useCallback((id: string) => {
    setFriendRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleAcceptGameInvite = useCallback(
    (invite: IncomingGameInvite) => {
      setGameInvites((prev) => prev.filter((i) => i.id !== invite.id));
      const client = ensureOnlineClient();
      setOnlineError(null);
      setInvitedFriendName(null);
      setOnlineLobbyOpen(true);
      setSocialModalTab('room');
      client.joinRoom(
        invite.roomCode,
        playerNameRef.current.trim() || t.player2
      );
    },
    [ensureOnlineClient, t.player2]
  );

  const handleDeclineGameInvite = useCallback((id: string) => {
    setGameInvites((prev) => prev.filter((i) => i.id !== id));
  }, []);

  useEffect(() => {
    return () => {
      clearBotTimers();
      onlineClientRef.current?.disconnect();
    };
  }, [clearBotTimers]);

  const perspective: PlayerColor = mode === 'online' ? myOnlineColor : 'white';
  const isMyTurn =
    mode === 'local'
      ? true
      : mode === 'bot'
        ? match.turn === 'white'
        : match.turn === myOnlineColor;

  const canInteract =
    screen === 'playing' &&
    !paused &&
    !showRotatePrompt &&
    isMyTurn &&
    (match.phase === 'rolling' || match.phase === 'moving');

  const legalMoves = useMemo(() => {
    if (match.phase !== 'moving' || !isMyTurn) return [];
    return getMaxLegalMoves(match, match.turn);
  }, [match, isMyTurn]);

  const combinedTargets = useMemo<Map<number, TargetMoveChain>>(() => {
    if (!canInteract || match.phase !== 'moving' || selectedFrom === null) {
      return new Map();
    }
    return getCombinedTargetsFrom(match, selectedFrom);
  }, [canInteract, match, selectedFrom]);

  const turnConfirmable = useMemo(() => {
    return match.phase === 'moving' && isMyTurn && canConfirmTurn(match);
  }, [match, isMyTurn]);

  // Reset Turn Clock cleanly on every new turnId
  useEffect(() => {
    setTurnSecondsLeft(turnTimeLimit);
    timeoutHandledTurnRef.current = -1;
  }, [match.turnId, match.roundNumber, turnTimeLimit]);

  // Auto-select bar checker when player MUST re-enter from bar
  useEffect(() => {
    if (canInteract && match.phase === 'moving' && match.bar[match.turn] > 0) {
      const barIdx = barIndexOf(match.turn);
      if (legalMoves.some((m) => m.from === barIdx)) {
        setSelectedFrom(barIdx);
      }
    }
  }, [canInteract, match.phase, match.turn, match.bar, legalMoves]);

  const handleConfirmTurn = useCallback(() => {
    if (!turnConfirmable) return;
    setSelectedFrom(null);
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'confirm_turn' });
    } else {
      setMatch((prev) => confirmTurn(prev));
    }
  }, [mode, turnConfirmable]);

  useEffect(() => {
    if (
      screen === 'playing' &&
      !paused &&
      !showRotatePrompt &&
      match.phase === 'moving' &&
      match.noMovesBlocked &&
      isMyTurn
    ) {
      const id = window.setTimeout(() => {
        handleConfirmTurn();
      }, 1150);
      return () => window.clearTimeout(id);
    }
  }, [
    screen,
    paused,
    showRotatePrompt,
    match.phase,
    match.noMovesBlocked,
    isMyTurn,
    handleConfirmTurn,
  ]);

  useEffect(() => {
    if (
      autoConfirm &&
      screen === 'playing' &&
      !paused &&
      !showRotatePrompt &&
      turnConfirmable &&
      !match.noMovesBlocked &&
      match.turnMoves.length > 0
    ) {
      const id = window.setTimeout(() => {
        handleConfirmTurn();
      }, 360);
      return () => window.clearTimeout(id);
    }
  }, [
    autoConfirm,
    screen,
    paused,
    showRotatePrompt,
    turnConfirmable,
    match.noMovesBlocked,
    match.turnMoves.length,
    handleConfirmTurn,
  ]);

  const executeMoveChain = useCallback(
    (steps: MoveStep[]) => {
      if (steps.length === 0) return;
      setSelectedFrom(null);
      const anyHit = steps.some((s) => s.isHit);
      const anyBearOff = steps.some((s) => s.to === 0 || s.to === 25);
      if (anyHit) soundEngine.playHit();
      else soundEngine.playMove(anyBearOff);

      if (mode === 'online') {
        if (steps.length === 1) {
          onlineClientRef.current?.send({ type: 'move', move: steps[0] });
        } else {
          onlineClientRef.current?.send({ type: 'move_chain', moves: steps });
        }
        return;
      }

      setMatch((prev) => {
        let cur = prev;
        for (const step of steps) {
          cur = applyMove(cur, step);
        }
        if (cur.phase === 'round_over' || cur.phase === 'match_over') {
          soundEngine.playGameEnd(cur.lastRoundResult?.winner === perspective);
        }
        return cur;
      });
    },
    [mode, perspective]
  );

  // STRICT SINGLE-ROLL GUARD: impossible to roll twice in the same turn!
  const handleRollDice = useCallback(() => {
    if (
      !canInteract ||
      match.phase !== 'rolling' ||
      match.rolledTurnId === match.turnId ||
      rolledTurnIdRef.current === match.turnId
    ) {
      return;
    }
    rolledTurnIdRef.current = match.turnId;
    setSelectedFrom(null);
    triggerDiceAnimation();

    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'roll_dice' });
      return;
    }

    const d1 = rollDieRandom();
    const d2 = rollDieRandom();
    setMatch((prev) => applyRollDice(prev, d1, d2));
  }, [
    canInteract,
    match.phase,
    match.rolledTurnId,
    match.turnId,
    mode,
    triggerDiceAnimation,
  ]);

  // LIVE TURN CLOCK TICK & AUTO-PLAY ON TIMEOUT
  useEffect(() => {
    if (
      turnTimeLimit <= 0 ||
      screen !== 'playing' ||
      paused ||
      showRotatePrompt ||
      (match.phase !== 'rolling' && match.phase !== 'moving')
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setTurnSecondsLeft((prev) => {
        if (prev <= 1) return 0;
        const next = prev - 1;
        if (next <= 5 && isMyTurn) {
          soundEngine.playTick();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [
    turnTimeLimit,
    screen,
    paused,
    showRotatePrompt,
    match.phase,
    isMyTurn,
  ]);

  useEffect(() => {
    if (
      turnTimeLimit <= 0 ||
      turnSecondsLeft > 0 ||
      !canInteract ||
      timeoutHandledTurnRef.current === match.turnId
    ) {
      return;
    }

    if (match.phase === 'rolling') {
      handleRollDice();
      setTurnSecondsLeft(Math.min(12, turnTimeLimit));
      return;
    }

    if (match.phase === 'moving') {
      timeoutHandledTurnRef.current = match.turnId;
      setTimeoutNotice(true);
      window.setTimeout(() => setTimeoutNotice(false), 2600);

      if (canConfirmTurn(match)) {
        handleConfirmTurn();
        return;
      }

      const autoPlan = chooseBotTurn(match, 'easy');
      if (autoPlan.length > 0) {
        executeMoveChain(autoPlan);
        window.setTimeout(() => {
          if (mode === 'online') {
            onlineClientRef.current?.send({ type: 'confirm_turn' });
          } else {
            setMatch((prev) =>
              canConfirmTurn(prev) ? confirmTurn(prev) : prev
            );
          }
        }, 280);
      } else {
        handleConfirmTurn();
      }
    }
  }, [
    turnTimeLimit,
    turnSecondsLeft,
    canInteract,
    match,
    mode,
    handleRollDice,
    handleConfirmTurn,
    executeMoveChain,
  ]);

  const handleUndo = useCallback(() => {
    if (
      !canInteract ||
      match.phase !== 'moving' ||
      match.turnMoves.length === 0
    ) {
      return;
    }
    setSelectedFrom(null);
    soundEngine.playMove(false);
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'undo' });
    } else {
      setMatch((prev) => undoLastMove(prev));
    }
  }, [canInteract, match.phase, match.turnMoves.length, mode]);

  const handleSwapDice = useCallback(() => {
    if (!canInteract || match.phase !== 'moving') return;
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'swap_dice' });
    } else {
      setMatch((prev) => swapDiceOrder(prev));
    }
  }, [canInteract, match.phase, mode]);

  const handleOfferDouble = useCallback(() => {
    if (!canInteract || !canOfferDouble(match, match.turn)) return;
    soundEngine.playDouble();
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'offer_double' });
    } else {
      setMatch((prev) => offerDouble(prev, prev.turn));
    }
  }, [canInteract, match, mode]);

  const handleRespondDouble = useCallback(
    (accept: boolean) => {
      soundEngine.playDouble();
      if (mode === 'online') {
        onlineClientRef.current?.send({ type: 'respond_double', accept });
      } else {
        setMatch((prev) => {
          const next = respondToDouble(prev, accept);
          if (next.phase === 'round_over' || next.phase === 'match_over') {
            soundEngine.playGameEnd(
              next.lastRoundResult?.winner === perspective
            );
          }
          return next;
        });
      }
    },
    [mode, perspective]
  );

  const handleResignHand = useCallback(() => {
    setPaused(false);
    setSelectedFrom(null);
    const resigningColor: PlayerColor =
      mode === 'online'
        ? myOnlineColor
        : mode === 'local'
          ? match.turn
          : 'white';

    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'resign_round' });
      return;
    }

    setMatch((prev) => {
      const next = resignRound(prev, resigningColor);
      soundEngine.playGameEnd(next.lastRoundResult?.winner === perspective);
      return next;
    });
  }, [mode, myOnlineColor, match.turn, perspective]);

  // Bot turn automation
  useEffect(() => {
    if (screen !== 'playing' || paused || showRotatePrompt || mode !== 'bot') {
      return;
    }

    if (match.phase === 'doubling_offer' && match.pendingDoubleFrom === 'white') {
      const id = window.setTimeout(() => {
        const accept = shouldBotAcceptDouble(match, 'black');
        handleRespondDouble(accept);
        if (accept) {
          pushReaction({
            id: `bot-r-${Date.now()}`,
            sender: 'black',
            senderName: t.botName,
            kind: 'quick',
            emoji: '🔥',
            text: t.quickLabels.qr_fire,
            timestamp: Date.now(),
          });
        }
      }, 900);
      botTimersRef.current.push(id);
      return () => clearBotTimers();
    }

    if (match.turn !== 'black') return;

    if (match.phase === 'rolling') {
      const id = window.setTimeout(() => {
        triggerDiceAnimation();
        const d1 = rollDieRandom();
        const d2 = rollDieRandom();
        setMatch((prev) => applyRollDice(prev, d1, d2));
        if (d1 === 6 && d2 === 6) {
          pushReaction({
            id: `bot-66-${Date.now()}`,
            sender: 'black',
            senderName: t.botName,
            kind: 'sticker',
            stickerId: 'st_dice_king',
            text: t.stickerCaptions.st_dice_king,
            timestamp: Date.now(),
          });
        }
      }, 700);
      botTimersRef.current.push(id);
      return () => clearBotTimers();
    }

    if (match.phase === 'moving') {
      if (match.noMovesBlocked || canConfirmTurn(match)) {
        const id = window.setTimeout(() => {
          setMatch((prev) => confirmTurn(prev));
        }, match.noMovesBlocked ? 1050 : 460);
        botTimersRef.current.push(id);
        return () => clearBotTimers();
      }

      const plan = chooseBotTurn(match, difficulty);
      if (plan.length === 0) {
        const id = window.setTimeout(() => {
          setMatch((prev) => confirmTurn(prev));
        }, 500);
        botTimersRef.current.push(id);
        return () => clearBotTimers();
      }

      const step = plan[0];
      const id = window.setTimeout(() => {
        if (step.isHit) {
          soundEngine.playHit();
          if (Math.random() < 0.45) {
            pushReaction({
              id: `bot-hit-${Date.now()}`,
              sender: 'black',
              senderName: t.botName,
              kind: 'sticker',
              stickerId: 'st_tea_master',
              text: t.stickerCaptions.st_tea_master,
              timestamp: Date.now(),
            });
          }
        } else {
          soundEngine.playMove(step.to === 25);
        }

        setMatch((prev) => {
          const next = applyMove(prev, step);
          if (next.phase === 'round_over' || next.phase === 'match_over') {
            soundEngine.playGameEnd(next.lastRoundResult?.winner === 'white');
          }
          return next;
        });
      }, 580);
      botTimersRef.current.push(id);
      return () => clearBotTimers();
    }
  }, [
    screen,
    paused,
    showRotatePrompt,
    mode,
    match,
    difficulty,
    clearBotTimers,
    handleRespondDouble,
    pushReaction,
    t,
    triggerDiceAnimation,
  ]);

  const handleSelectPoint = useCallback(
    (pointIdx: number) => {
      if (!canInteract || match.phase !== 'moving') return;

      if (selectedFrom !== null) {
        const chain = combinedTargets.get(pointIdx);
        if (chain) {
          executeMoveChain(chain.steps);
          return;
        }
      }

      if (selectedFrom === pointIdx) {
        const fromHere = legalMoves.filter((m) => m.from === pointIdx);
        if (fromHere.length > 0) {
          const preferredDie = match.remainingDice[0];
          const preferred =
            fromHere.find((m) => m.die === preferredDie) ?? fromHere[0];
          executeMoveChain([preferred]);
          return;
        }
      }

      if (legalMoves.some((m) => m.from === pointIdx)) {
        setSelectedFrom(pointIdx);
      } else {
        setSelectedFrom(null);
      }
    },
    [
      canInteract,
      match.phase,
      match.remainingDice,
      selectedFrom,
      combinedTargets,
      legalMoves,
      executeMoveChain,
    ]
  );

  const handleSelectBar = useCallback(
    (color: PlayerColor) => {
      if (!canInteract || match.phase !== 'moving' || color !== match.turn) return;
      const barIdx = barIndexOf(color);
      const fromBar = legalMoves.filter((m) => m.from === barIdx);
      if (fromBar.length === 0) return;

      if (selectedFrom === barIdx && fromBar.length === 1) {
        executeMoveChain([fromBar[0]]);
      } else {
        setSelectedFrom(barIdx);
      }
    },
    [
      canInteract,
      match.phase,
      match.turn,
      legalMoves,
      selectedFrom,
      executeMoveChain,
    ]
  );

  const handleSelectBearOff = useCallback(
    (color: PlayerColor) => {
      if (!canInteract || match.phase !== 'moving' || color !== match.turn) return;
      if (selectedFrom === null) return;
      const offIdx = offIndexOf(color);
      const chain = combinedTargets.get(offIdx);
      if (chain) {
        executeMoveChain(chain.steps);
      }
    },
    [
      canInteract,
      match.phase,
      match.turn,
      selectedFrom,
      combinedTargets,
      executeMoveChain,
    ]
  );

  const handleSendReaction = useCallback(
    (
      kind: 'quick' | 'sticker',
      text: string,
      opts?: { emoji?: string; stickerId?: string }
    ) => {
      const senderColor: PlayerColor =
        mode === 'online'
          ? myOnlineColor
          : mode === 'local'
            ? match.turn
            : 'white';
      const senderLabel =
        mode === 'online'
          ? playerName.trim() || t.you
          : mode === 'local'
            ? senderColor === 'white'
              ? t.player1
              : t.player2
            : t.you;

      if (mode === 'online') {
        onlineClientRef.current?.send({
          type: 'send_reaction',
          kind,
          text,
          emoji: opts?.emoji,
          stickerId: opts?.stickerId,
        });
        return;
      }

      pushReaction({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: senderColor,
        senderName: senderLabel,
        kind,
        text,
        emoji: opts?.emoji,
        stickerId: opts?.stickerId,
        timestamp: Date.now(),
      });

      if (mode === 'bot' && Math.random() < 0.55) {
        const replies = [
          { stickerId: 'st_chay', text: t.stickerCaptions.st_chay },
          { stickerId: 'st_clap_star', text: t.stickerCaptions.st_clap_star },
          { stickerId: 'st_lucky', text: t.stickerCaptions.st_lucky },
        ];
        const pick = replies[Math.floor(Math.random() * replies.length)];
        window.setTimeout(() => {
          pushReaction({
            id: `bot-reply-${Date.now()}`,
            sender: 'black',
            senderName: t.botName,
            kind: 'sticker',
            stickerId: pick.stickerId,
            text: pick.text,
            timestamp: Date.now(),
          });
        }, 1200);
      }
    },
    [mode, myOnlineColor, match.turn, playerName, pushReaction, t]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (screen === 'title' && !onlineLobbyOpen) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startFreshOfflineMatch('bot');
        }
        return;
      }

      if (screen === 'playing') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          if (stickerDrawerOpen) setStickerDrawerOpen(false);
          else setPaused((v) => !v);
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setMuted((v) => !v);
        } else if (e.key === ' ' && !paused && canInteract) {
          if (match.phase === 'rolling') {
            e.preventDefault();
            handleRollDice();
          } else if (turnConfirmable) {
            e.preventDefault();
            handleConfirmTurn();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    onlineLobbyOpen,
    stickerDrawerOpen,
    paused,
    canInteract,
    match.phase,
    turnConfirmable,
    startFreshOfflineMatch,
    handleRollDice,
    handleConfirmTurn,
  ]);

  const handleOutcomePrimary = () => {
    if (mode === 'online') {
      if (match.phase === 'round_over') {
        onlineClientRef.current?.send({ type: 'next_round' });
      } else {
        onlineClientRef.current?.send({ type: 'request_rematch' });
      }
      return;
    }

    if (match.phase === 'round_over') {
      let next = createNextRound(match);
      let w = rollDieRandom();
      let b = rollDieRandom();
      while (w === b) {
        w = rollDieRandom();
        b = rollDieRandom();
      }
      next = applyOpeningRoll(next, w, b);
      rolledTurnIdRef.current = next.rolledTurnId;
      setMatch(next);
      setSelectedFrom(null);
      triggerDiceAnimation();
    } else {
      startFreshOfflineMatch(mode, targetScore);
    }
  };

  const handleBackToTitle = () => {
    clearBotTimers();
    if (mode === 'online') {
      onlineClientRef.current?.disconnect();
      setOnlineRoom(null);
    }
    setPaused(false);
    setStickerDrawerOpen(false);
    setScreen('title');
  };

  const whiteName =
    mode === 'online'
      ? onlineRoom?.players.white?.name ?? t.playerWhite
      : mode === 'local'
        ? t.player1
        : t.you;
  const blackName =
    mode === 'online'
      ? onlineRoom?.players.black?.name ?? t.playerBlack
      : mode === 'local'
        ? t.player2
        : t.botName;

  const topColor: PlayerColor = opponentOf(perspective);
  const bottomColor: PlayerColor = perspective;
  const topName = topColor === 'white' ? whiteName : blackName;
  const bottomName = bottomColor === 'white' ? whiteName : blackName;

  const topPips = getPipCount(match, topColor);
  const bottomPips = getPipCount(match, bottomColor);

  const statusBanner = useMemo(() => {
    if (timeoutNotice) return t.timeOutAuto;
    if (
      mode === 'online' &&
      onlineRoom &&
      !onlineRoom.players[opponentOf(myOnlineColor)]?.connected
    ) {
      return t.opponentOffline;
    }
    if (match.phase === 'moving' && match.noMovesBlocked) {
      return t.noMoves;
    }
    if (match.phase === 'rolling') {
      if (isMyTurn) return t.yourTurnRoll;
      return mode === 'bot' ? t.botThinking : t.opponentTurn;
    }
    if (match.phase === 'moving') {
      if (!isMyTurn) return mode === 'bot' ? t.botThinking : t.opponentTurn;
      if (match.bar[match.turn] > 0) return t.mustEnterBar;
      return t.yourTurnMove;
    }
    return '';
  }, [timeoutNotice, mode, onlineRoom, myOnlineColor, match, isMyTurn, t]);

  // Shared Floating Incoming Invite / Friend Request Toast Banner
  const latestInvite = gameInvites[0] ?? null;
  const latestFriendReq = !latestInvite ? (friendRequests[0] ?? null) : null;
  const liveSocialBanner =
    !onlineLobbyOpen && (latestInvite || latestFriendReq) ? (
      <div
        role="status"
        data-testid="live-invite-banner"
        className="fixed top-3 inset-x-3 sm:inset-x-auto sm:start-1/2 sm:-translate-x-1/2 z-50 max-w-[440px] mx-auto rounded-2xl bg-[#1E140B] border-2 border-amber-400/75 shadow-[0_18px_48px_rgba(0,0,0,0.85)] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-[#FFF8EB]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-amber-300 truncate">
              {latestInvite ? t.incomingGameInvite : t.incomingFriendReq}
            </div>
            <div className="text-xs font-extrabold truncate">
              {latestInvite ? latestInvite.fromName : latestFriendReq?.fromName}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (latestInvite) handleAcceptGameInvite(latestInvite);
              else if (latestFriendReq) handleAcceptFriendRequest(latestFriendReq);
            }}
            className="h-9 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#072116] font-extrabold text-xs cursor-pointer whitespace-nowrap"
          >
            {latestInvite ? t.acceptGameInvite : t.acceptFriend}
          </button>
          <button
            type="button"
            onClick={() => {
              if (latestInvite) handleDeclineGameInvite(latestInvite.id);
              else if (latestFriendReq)
                handleDeclineFriendRequest(latestFriendReq.id);
            }}
            aria-label={t.declineReq}
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-amber-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    ) : null;

  const friendsModalEl = onlineLobbyOpen ? (
    <FriendsModal
      lang={lang}
      t={t}
      initialTab={socialModalTab}
      myFriendCode={myFriendCode}
      playerName={playerName}
      friends={friends}
      onlineMap={onlineMap}
      friendRequests={friendRequests}
      gameInvites={gameInvites}
      connectionStatus={connStatus}
      waitingRoomCode={
        onlineRoom?.status === 'waiting' ? onlineRoom.roomCode : null
      }
      invitedFriendName={invitedFriendName}
      errorMessage={onlineError}
      initialJoinCode={initialRoomParam}
      initialAddFriendCode={initialAddFriendParam}
      onChangePlayerName={setPlayerName}
      onAddFriend={handleAddFriend}
      onRemoveFriend={handleRemoveFriend}
      onRefreshOnline={handleRefreshOnline}
      onInviteFriend={handleInviteFriend}
      onAcceptFriendRequest={handleAcceptFriendRequest}
      onDeclineFriendRequest={handleDeclineFriendRequest}
      onAcceptGameInvite={handleAcceptGameInvite}
      onDeclineGameInvite={handleDeclineGameInvite}
      onCreateRoom={() => {
        const client = ensureOnlineClient();
        setOnlineError(null);
        setInvitedFriendName(null);
        client.createRoom(playerName.trim() || t.player1, targetScore);
      }}
      onJoinRoom={(code) => {
        const client = ensureOnlineClient();
        setOnlineError(null);
        setInvitedFriendName(null);
        client.joinRoom(code, playerName.trim() || t.player2);
      }}
      onLeaveWaitingRoom={() => {
        onlineClientRef.current?.disconnect();
        setOnlineRoom(null);
        setInvitedFriendName(null);
      }}
      onClose={() => {
        if (onlineRoom?.status === 'waiting') {
          onlineClientRef.current?.disconnect();
          setOnlineRoom(null);
          setInvitedFriendName(null);
        }
        setOnlineLobbyOpen(false);
      }}
    />
  ) : null;

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          lang={lang}
          t={t}
          targetScore={targetScore}
          difficulty={difficulty}
          turnTimeLimit={turnTimeLimit}
          muted={muted}
          pendingRequestsCount={pendingRequestsCount}
          onChangeLang={setLang}
          onToggleMute={() => setMuted((v) => !v)}
          onChangeTargetScore={setTargetScore}
          onChangeDifficulty={setDifficulty}
          onChangeTurnTimeLimit={setTurnTimeLimit}
          onStartBot={() => startFreshOfflineMatch('bot')}
          onOpenFriends={() => {
            setOnlineError(null);
            setSocialModalTab(
              pendingRequestsCount > 0 ? 'requests' : 'friends'
            );
            setOnlineLobbyOpen(true);
            handleRefreshOnline();
          }}
          onOpenOnline={() => {
            setOnlineError(null);
            setSocialModalTab('room');
            setOnlineLobbyOpen(true);
          }}
          onStartLocal={() => startFreshOfflineMatch('local')}
        />
        {liveSocialBanner}
        {friendsModalEl}
      </>
    );
  }

  const canRollNow =
    canInteract &&
    match.phase === 'rolling' &&
    match.rolledTurnId !== match.turnId &&
    !diceRolling;
  const canDoubleNow = canInteract && canOfferDouble(match, match.turn);
  const canUndoNow =
    canInteract && match.phase === 'moving' && match.turnMoves.length > 0;
  const canSwapNow =
    canInteract &&
    match.phase === 'moving' &&
    match.dice !== null &&
    match.dice[0] !== match.dice[1] &&
    match.remainingDice.length === 2;
  const canBearOffNow =
    canInteract &&
    match.phase === 'moving' &&
    selectedFrom !== null &&
    combinedTargets.has(offIndexOf(match.turn));
  const isClockUrgent = turnTimeLimit > 0 && turnSecondsLeft <= 5;
  const clockPct =
    turnTimeLimit > 0
      ? Math.max(0, Math.min(100, (turnSecondsLeft / turnTimeLimit) * 100))
      : 100;

  // Instant 1-tap quick banter buttons (کل‌کل سریع) right next to gameplay
  const quickBanterPicks = QUICK_REACTIONS.slice(0, 4);

  return (
    <div
      className={`relative w-full h-[100dvh] bg-[#120A06] text-[#F7F1E5] flex overflow-hidden ${
        isMobileLandscape ? 'flex-row' : 'flex-col'
      }`}
    >
      {isMobileLandscape ? (
        /* ========== ZERO-MARGIN FULLSCREEN 3D MOBILE LANDSCAPE MODE ========== */
        <>
          <main className="relative z-10 flex-1 min-w-0 h-full overflow-hidden">
            <BackgammonBoard3D
              match={match}
              perspective={perspective}
              theme={theme}
              cameraPreset={cameraPreset}
              lang={lang}
              t={t}
              canInteract={canInteract}
              legalMoves={legalMoves}
              combinedTargets={combinedTargets}
              selectedFrom={selectedFrom}
              rollTriggerKey={rollTriggerKey}
              onSelectPoint={handleSelectPoint}
              onSelectBar={handleSelectBar}
              onSelectBearOff={handleSelectBearOff}
              onRollClick={handleRollDice}
            />
          </main>

          {/* Slim High-Focus Side Rail for Mobile Landscape (Game + Quick Banter) */}
          <aside
            data-testid="landscape-side-dock"
            className="relative z-20 w-[136px] shrink-0 h-full px-1.5 py-1.5 border-s border-amber-400/25 bg-[#120A06] flex flex-col justify-between gap-1"
          >
            {/* Opponent Compact Strip */}
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className={`w-5 h-5 rounded-full shrink-0 overflow-hidden border-2 ${
                    match.turn === topColor
                      ? 'border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                      : 'border-amber-200/25'
                  }`}
                >
                  <img
                    src={
                      topColor === 'white' ? CHECKER_IVORY_IMG : CHECKER_EBONY_IMG
                    }
                    alt=""
                    className="w-full h-full object-cover scale-[1.2]"
                  />
                </div>
                <span className="text-[11px] font-extrabold text-[#FFF8EB] truncate">
                  {topName}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-amber-100/80 tabular-nums">
                <span className="text-amber-300 font-bold">
                  {formatNum(match.scores[topColor], lang)}/
                  {formatNum(match.targetScore, lang)}
                </span>
                <span>
                  {t.pip} {formatNum(topPips, lang)}
                </span>
              </div>
            </div>

            {/* Turn Timer + Status */}
            <div className="flex flex-col gap-0.5 py-1 border-y border-amber-300/15">
              {turnTimeLimit > 0 && (
                <div className="flex flex-col gap-0.5">
                  <div
                    className={`flex items-center justify-between text-[11px] font-extrabold tabular-nums ${
                      isClockUrgent ? 'text-red-400' : 'text-amber-300'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatClock(turnSecondsLeft, lang)}
                    </span>
                    {match.isCrawfordGame && (
                      <span className="text-[9px] text-amber-200">
                        {t.crawfordBadge}
                      </span>
                    )}
                  </div>
                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-700 ${
                        isClockUrgent ? 'bg-red-500' : 'bg-amber-400'
                      }`}
                      style={{ width: `${clockPct}%` }}
                    />
                  </div>
                </div>
              )}
              <div className="text-[10px] font-bold text-amber-100/90 leading-tight line-clamp-2">
                {statusBanner}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-col gap-1">
              {canRollNow && (
                <button
                  type="button"
                  data-testid="roll-dice-btn"
                  onClick={handleRollDice}
                  className="w-full min-h-[36px] px-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-[#1F1006] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.rollDice}</span>
                </button>
              )}

              {canBearOffNow && (
                <button
                  type="button"
                  onClick={() => handleSelectBearOff(match.turn)}
                  className="w-full min-h-[36px] px-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1F1006] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.bearOffNow}</span>
                </button>
              )}

              {turnConfirmable && !match.noMovesBlocked && (
                <button
                  type="button"
                  onClick={handleConfirmTurn}
                  className="w-full min-h-[36px] px-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#082218] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.confirmTurn}</span>
                </button>
              )}

              {(canUndoNow || canSwapNow || canDoubleNow) && (
                <div className="grid grid-cols-2 gap-1">
                  {canUndoNow && (
                    <button
                      type="button"
                      onClick={handleUndo}
                      aria-label={t.undo}
                      className="min-h-[30px] rounded-lg bg-[#241A13] border border-amber-300/25 text-amber-100 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Undo2 className="w-3 h-3" />
                      <span>{t.undo}</span>
                    </button>
                  )}
                  {canSwapNow && (
                    <button
                      type="button"
                      onClick={handleSwapDice}
                      aria-label={t.swapDice}
                      className="min-h-[30px] rounded-lg bg-[#241A13] border border-amber-300/25 text-amber-200 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                    </button>
                  )}
                  {canDoubleNow && (
                    <button
                      type="button"
                      onClick={handleOfferDouble}
                      className="min-h-[30px] rounded-lg bg-[#352212] border border-amber-400/50 text-amber-300 font-extrabold text-[10px] flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <span>{t.double}</span>
                      <span>{formatNum(match.cubeValue * 2, lang)}×</span>
                    </button>
                  )}
                </div>
              )}

              {/* 1-Tap Quick Banter (کل‌کل سریع) + Sticker Drawer */}
              <div className="grid grid-cols-4 gap-1 pt-0.5">
                {quickBanterPicks.map((item) => {
                  const label = t.quickLabels[item.id] ?? item.label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleSendReaction('quick', label, { emoji: item.emoji })
                      }
                      aria-label={label}
                      title={label}
                      className="h-8 rounded-lg bg-[#1F150E] hover:bg-[#2E2016] active:scale-90 border border-amber-300/25 text-sm flex items-center justify-center cursor-pointer"
                    >
                      {item.emoji}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStickerDrawerOpen(true)}
                aria-label={t.reactionsTitle}
                className="w-full min-h-[30px] rounded-lg bg-[#1A332A] hover:bg-[#234539] border border-amber-300/35 text-amber-200 font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer"
              >
                <SmilePlus className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{t.stickers}</span>
              </button>
            </div>

            {/* Bottom Player + Utility Icons */}
            <div className="flex flex-col gap-1 pt-1 border-t border-amber-300/15">
              <div className="flex items-center justify-between text-[10px] text-amber-100/85 tabular-nums">
                <span className="font-extrabold text-[#FFF8EB] truncate max-w-[64px]">
                  {bottomName}
                </span>
                <span className="text-amber-300 font-bold">
                  {formatNum(match.scores[bottomColor], lang)}/
                  {formatNum(match.targetScore, lang)} ·{' '}
                  {formatNum(bottomPips, lang)}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCameraPreset((c) => (c === '3d' ? 'top' : '3d'))
                  }
                  aria-label={t.cameraToggle}
                  title={cameraPreset === '3d' ? t.cameraTop : t.camera3D}
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  <Box className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={
                    isFullscreen ? t.fullscreenExit : t.fullscreenEnter
                  }
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((v) => !v)}
                  aria-label={t.soundEffects}
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-3.5 h-3.5 text-amber-200/55" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setPaused(true)}
                  aria-label={t.pauseTitle}
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5 text-amber-300" />
                </button>
              </div>
            </div>
          </aside>
        </>
      ) : (
        /* ========== FULL-BLEED 3D DESKTOP & MOBILE PORTRAIT LAYOUT ========== */
        <>
          {/* TOP COMPACT OPPONENT HUD STRIP (No backdrop-blur over WebGL!) */}
          <header className="relative z-20 shrink-0 h-11 sm:h-12 px-2 sm:px-5 flex items-center justify-between gap-1.5 sm:gap-2 border-b border-amber-300/20 bg-[#120A06]">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 sm:flex-initial">
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0 overflow-hidden border-2 ${
                  match.turn === topColor
                    ? 'border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                    : 'border-amber-200/30'
                }`}
              >
                <img
                  src={
                    topColor === 'white' ? CHECKER_IVORY_IMG : CHECKER_EBONY_IMG
                  }
                  alt=""
                  className="w-full h-full object-cover scale-[1.2]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-extrabold text-[#FFF8EB] truncate whitespace-nowrap">
                    {topName}
                  </span>
                  {mode === 'online' && onlineRoom && (
                    <span className="text-[11px] font-bold text-amber-300/80 tabular-nums whitespace-nowrap">
                      #{formatNum(onlineRoom.roomCode, lang)}
                    </span>
                  )}
                  {match.isCrawfordGame && (
                    <span className="hidden sm:inline text-[10px] font-extrabold text-amber-300 border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 rounded-md whitespace-nowrap">
                      {t.crawfordBadge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-amber-100/75 tabular-nums whitespace-nowrap">
                  <strong className="text-amber-300">
                    {formatNum(match.scores[topColor], lang)}/
                    {formatNum(match.targetScore, lang)}
                  </strong>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t.pip} {formatNum(topPips, lang)}
                  </span>
                </div>
              </div>
            </div>

            {/* Center Status + Turn Timer (Desktop) */}
            <div className="hidden md:flex items-center gap-3 min-w-0">
              <span className="text-xs font-bold text-amber-200/95 whitespace-nowrap truncate max-w-[300px]">
                {statusBanner}
              </span>
              {turnTimeLimit > 0 && (
                <div
                  data-testid="turn-clock"
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-extrabold tabular-nums ${
                    isClockUrgent
                      ? 'bg-red-950/90 border-red-400/70 text-red-200'
                      : 'bg-[#1F150E] border-amber-400/35 text-amber-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{formatClock(turnSecondsLeft, lang)}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Mobile Turn Clock Pill */}
              {turnTimeLimit > 0 && (
                <div
                  data-testid="mobile-turn-clock"
                  className={`md:hidden flex items-center gap-1 px-1.5 h-7 rounded-lg border text-[10px] font-extrabold tabular-nums ${
                    isClockUrgent
                      ? 'bg-red-950/90 border-red-400/70 text-red-200'
                      : 'bg-[#1F150E] border-amber-400/35 text-amber-200'
                  }`}
                >
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{formatClock(turnSecondsLeft, lang)}</span>
                </div>
              )}

              {/* Friends & Invites quick button */}
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setSocialModalTab(
                    pendingRequestsCount > 0 ? 'requests' : 'friends'
                  );
                  setOnlineLobbyOpen(true);
                  handleRefreshOnline();
                }}
                aria-label={t.friendsBtn}
                title={t.friendsBtn}
                className="relative w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-200 flex items-center justify-center cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                {pendingRequestsCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[15px] h-3.5 px-1 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {formatNum(pendingRequestsCount, lang)}
                  </span>
                )}
              </button>

              {/* 3D Camera Angle Toggle */}
              <button
                type="button"
                tabIndex={-1}
                data-testid="camera-toggle-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setCameraPreset((c) => (c === '3d' ? 'top' : '3d'));
                }}
                aria-label={t.cameraToggle}
                title={cameraPreset === '3d' ? t.cameraTop : t.camera3D}
                className="h-7 w-7 sm:w-auto sm:h-9 sm:px-2.5 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="hidden lg:inline">
                  {cameraPreset === '3d' ? t.camera3D : t.cameraTop}
                </span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  toggleFullscreen();
                }}
                aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
                title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-100 flex items-center justify-center cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted((v) => !v);
                }}
                aria-label={t.soundEffects}
                className="hidden sm:flex w-9 h-9 rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-100 items-center justify-center cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-amber-200/55" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-300" />
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setPaused(true);
                }}
                aria-label={t.pauseTitle}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-100 flex items-center justify-center cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
              </button>
            </div>
          </header>

          {/* Thin Live Turn Timer Progress Bar */}
          {turnTimeLimit > 0 && (
            <div className="relative z-20 shrink-0 w-full h-[3px] bg-black/70">
              <div
                className={`h-full transition-all duration-700 ${
                  isClockUrgent ? 'bg-red-500' : 'bg-amber-400'
                }`}
                style={{ width: `${clockPct}%` }}
              />
            </div>
          )}

          {/* FULL-BLEED 3D PERSEPOLIS BACKGAMMON VIEWPORT */}
          <main className="relative z-10 flex-1 min-h-0 w-full overflow-hidden">
            {/* Compact Mobile Status Overlay */}
            {statusBanner && (
              <div className="md:hidden pointer-events-none absolute top-2 inset-x-0 z-20 flex justify-center px-3">
                <div className="px-3 py-1 rounded-full bg-[#120A06]/90 border border-amber-400/35 text-[11px] font-bold text-amber-200 truncate max-w-full shadow-lg">
                  {statusBanner}
                </div>
              </div>
            )}

            <BackgammonBoard3D
              match={match}
              perspective={perspective}
              theme={theme}
              cameraPreset={cameraPreset}
              lang={lang}
              t={t}
              canInteract={canInteract}
              legalMoves={legalMoves}
              combinedTargets={combinedTargets}
              selectedFrom={selectedFrom}
              rollTriggerKey={rollTriggerKey}
              onSelectPoint={handleSelectPoint}
              onSelectBar={handleSelectBar}
              onSelectBearOff={handleSelectBearOff}
              onRollClick={handleRollDice}
            />
          </main>

          {/* MOBILE-ONLY CLEAN PLAYER INFO BAR */}
          <div className="relative z-20 sm:hidden shrink-0 px-3 py-1.5 border-t border-amber-300/18 bg-[#120A06] flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-6 h-6 rounded-full shrink-0 overflow-hidden border-2 ${
                  match.turn === bottomColor
                    ? 'border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)]'
                    : 'border-amber-200/30'
                }`}
              >
                <img
                  src={
                    bottomColor === 'white'
                      ? CHECKER_IVORY_IMG
                      : CHECKER_EBONY_IMG
                  }
                  alt=""
                  className="w-full h-full object-cover scale-[1.2]"
                />
              </div>
              <span className="font-extrabold text-[#FFF8EB] truncate">
                {bottomName}
              </span>
              <span className="text-amber-300 font-bold tabular-nums">
                {formatNum(match.scores[bottomColor], lang)}/
                {formatNum(match.targetScore, lang)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-amber-100/80 tabular-nums shrink-0">
              <span>
                {t.pip} {formatNum(bottomPips, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.borneOffShort} {formatNum(match.borneOff[bottomColor], lang)}/
                {formatNum(15, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300 font-bold">
                {t.cube} {formatNum(match.cubeValue, lang)}×
              </span>
            </div>
          </div>

          {/* BOTTOM ERGONOMIC THUMB-ZONE DOCK + 1-TAP QUICK BANTER (کل‌کل) */}
          <footer className="relative z-20 shrink-0 px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-2 border-t border-amber-300/20 bg-[#120A06]">
            <div className="max-w-[1120px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              {/* Desktop Player Summary */}
              <div className="hidden sm:flex items-center gap-2.5 min-w-0 shrink">
                <div
                  className={`w-8 h-8 rounded-full shrink-0 overflow-hidden border-2 ${
                    match.turn === bottomColor
                      ? 'border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                      : 'border-amber-200/30'
                  }`}
                >
                  <img
                    src={
                      bottomColor === 'white'
                        ? CHECKER_IVORY_IMG
                        : CHECKER_EBONY_IMG
                    }
                    alt=""
                    className="w-full h-full object-cover scale-[1.2]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#FFF8EB] truncate">
                    {bottomName}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-amber-100/75 tabular-nums">
                    <span className="text-amber-300 font-bold">
                      {formatNum(match.scores[bottomColor], lang)}/
                      {formatNum(match.targetScore, lang)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.pip} {formatNum(bottomPips, lang)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Controls + Quick Banter Strip */}
              <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
                <div className="flex-1 sm:flex-none flex items-center gap-1.5 sm:gap-2 min-w-0">
                  {canRollNow && (
                    <button
                      type="button"
                      data-testid="roll-dice-btn"
                      onClick={handleRollDice}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 sm:px-6 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-[#1F1006] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
                    >
                      <Dices className="w-4 h-4 shrink-0" />
                      <span>{t.rollDice}</span>
                    </button>
                  )}

                  {canBearOffNow && (
                    <button
                      type="button"
                      onClick={() => handleSelectBearOff(match.turn)}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 sm:px-5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-[#1F1006] font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{t.bearOffNow}</span>
                    </button>
                  )}

                  {turnConfirmable && !match.noMovesBlocked && (
                    <button
                      type="button"
                      onClick={handleConfirmTurn}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 sm:px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-[#082218] font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{t.confirmTurn}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {canUndoNow && (
                    <button
                      type="button"
                      onClick={handleUndo}
                      aria-label={t.undo}
                      className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-xl bg-[#241A13] hover:bg-[#31241B] border border-amber-300/25 text-amber-100 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Undo2 className="w-4 h-4 shrink-0" />
                      <span className="hidden sm:inline">{t.undo}</span>
                    </button>
                  )}

                  {canSwapNow && (
                    <button
                      type="button"
                      onClick={handleSwapDice}
                      aria-label={t.swapDice}
                      title={t.swapDice}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#241A13] hover:bg-[#31241B] border border-amber-200/25 text-amber-200 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  )}

                  {canDoubleNow && (
                    <button
                      type="button"
                      onClick={handleOfferDouble}
                      aria-label={t.double}
                      className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-[#352212] hover:bg-[#462D18] border border-amber-400/55 text-amber-300 font-extrabold text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.double}</span>
                      <span className="tabular-nums">
                        {formatNum(match.cubeValue * 2, lang)}×
                      </span>
                    </button>
                  )}

                  {/* 1-Tap Quick Banter Emojis (کل‌کل سریع) */}
                  <div
                    data-testid="quick-banter-bar"
                    className="flex items-center gap-1 ps-1 border-s border-amber-300/20"
                  >
                    {quickBanterPicks.slice(0, 3).map((item) => {
                      const label = t.quickLabels[item.id] ?? item.label;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            handleSendReaction('quick', label, {
                              emoji: item.emoji,
                            })
                          }
                          aria-label={label}
                          title={label}
                          className="w-10 h-11 rounded-xl bg-[#1F150E] hover:bg-[#2F2016] active:scale-90 border border-amber-300/25 text-base flex items-center justify-center cursor-pointer"
                        >
                          {item.emoji}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setStickerDrawerOpen(true)}
                      aria-label={t.reactionsTitle}
                      className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-xl bg-[#1A332A] hover:bg-[#234539] border border-amber-300/35 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <SmilePlus className="w-5 h-5 text-amber-400 shrink-0" />
                      <span className="hidden xs:inline sm:inline">
                        {t.stickers}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Mobile Portrait Rotate-to-Landscape + Fullscreen Prompt */}
      {showRotatePrompt && (
        <RotatePromptOverlay
          t={t}
          onEnterFullscreenLandscape={enterFullscreenLandscape}
          onDismiss={() => setPortraitDismissed(true)}
        />
      )}

      {liveSocialBanner}
      {friendsModalEl}

      <ReactionOverlay reactions={reactions} perspective={perspective} />

      {stickerDrawerOpen && (
        <StickerDrawer
          t={t}
          onSendQuick={(emoji, label) =>
            handleSendReaction('quick', label, { emoji })
          }
          onSendSticker={(stickerId, caption) =>
            handleSendReaction('sticker', caption, { stickerId })
          }
          onClose={() => setStickerDrawerOpen(false)}
        />
      )}

      {match.phase === 'doubling_offer' && match.pendingDoubleFrom && (
        <DoubleOfferModal
          lang={lang}
          t={t}
          offererName={match.pendingDoubleFrom === 'white' ? whiteName : blackName}
          nextCubeValue={match.cubeValue * 2}
          isWaiting={
            mode === 'online'
              ? match.pendingDoubleFrom === myOnlineColor
              : mode === 'bot'
                ? match.pendingDoubleFrom === 'white'
                : false
          }
          onAccept={() => handleRespondDouble(true)}
          onDrop={() => handleRespondDouble(false)}
        />
      )}

      {paused && (
        <PauseSettingsModal
          lang={lang}
          t={t}
          theme={theme}
          muted={muted}
          autoConfirm={autoConfirm}
          turnTimeLimit={turnTimeLimit}
          canRestart={mode !== 'online'}
          canResign={
            match.phase !== 'round_over' && match.phase !== 'match_over'
          }
          onChangeTheme={setTheme}
          onChangeLang={setLang}
          onToggleMute={() => setMuted((v) => !v)}
          onToggleAutoConfirm={() => setAutoConfirm((v) => !v)}
          onChangeTurnTimeLimit={setTurnTimeLimit}
          onResume={() => setPaused(false)}
          onRestart={() =>
            startFreshOfflineMatch(
              mode === 'local' ? 'local' : 'bot',
              targetScore
            )
          }
          onResign={handleResignHand}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {(match.phase === 'round_over' || match.phase === 'match_over') &&
        match.lastRoundResult && (
          <OutcomeModal
            lang={lang}
            t={t}
            match={match}
            perspective={perspective}
            winnerName={
              match.lastRoundResult.winner === 'white' ? whiteName : blackName
            }
            opponentPips={getPipCount(
              match,
              opponentOf(match.lastRoundResult.winner)
            )}
            waitingRematch={
              mode === 'online' &&
              match.phase === 'match_over' &&
              Boolean(onlineRoom?.rematchVotes[myOnlineColor])
            }
            onPrimaryAction={handleOutcomePrimary}
            onBackToTitle={handleBackToTitle}
          />
        )}
    </div>
  );
}
```

---

### `src/game/types.ts`
```ts
export type PlayerColor = 'white' | 'black';

export type GameMode = 'bot' | 'local' | 'online';

export type BotDifficulty = 'easy' | 'medium' | 'hard';

export type BoardTheme = 'cyrus' | 'emerald' | 'marble';

export type WinType = 'normal' | 'gammon' | 'backgammon';

export type MatchPhase =
  | 'opening'
  | 'rolling'
  | 'moving'
  | 'doubling_offer'
  | 'round_over'
  | 'match_over';

export interface MoveStep {
  /** 1..24 for board points, 25 for white bar, 0 for black bar */
  from: number;
  /** 1..24 for board points, 0 for white bear-off, 25 for black bear-off */
  to: number;
  /** Die pip value consumed by this move (1..6) */
  die: number;
  /** Whether this move hits an opponent blot */
  isHit: boolean;
}

export interface TurnSnapshot {
  points: number[];
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
  remainingDice: number[];
}

export interface RoundResult {
  winner: PlayerColor;
  winType: WinType;
  pointsAwarded: number;
  byDrop?: boolean;
  byResign?: boolean;
  matchOver: boolean;
  matchWinner: PlayerColor | null;
}

export interface MatchState {
  /**
   * Length 26 array (indices 1..24 are points).
   * Positive integer = number of white checkers.
   * Negative integer = number of black checkers.
   */
  points: number[];
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
  turn: PlayerColor;
  phase: MatchPhase;
  dice: [number, number] | null;
  remainingDice: number[];
  openingRoll: { white: number; black: number; tied?: boolean } | null;
  turnStartSnapshot: TurnSnapshot | null;
  turnMoves: MoveStep[];
  noMovesBlocked: boolean;
  cubeValue: number;
  cubeOwner: PlayerColor | null;
  pendingDoubleFrom: PlayerColor | null;
  isCrawfordGame: boolean;
  crawfordUsed: boolean;
  targetScore: number;
  scores: { white: number; black: number };
  roundNumber: number;
  lastRoundResult: RoundResult | null;
  lastMove: {
    from: number;
    to: number;
    player: PlayerColor;
    isHit: boolean;
    seq: number;
  } | null;
  moveSeq: number;
  /** Monotonic turn counter preventing duplicate dice rolls within the same turn */
  turnId: number;
  rolledTurnId: number;
}

export interface ReactionPayload {
  id: string;
  sender: PlayerColor;
  senderName: string;
  kind: 'quick' | 'sticker';
  stickerId?: string;
  emoji?: string;
  text: string;
  timestamp: number;
}
```

---

### `src/game/protocol.ts`
```ts
import type { MatchState, MoveStep, PlayerColor, ReactionPayload } from './types';

export interface OnlinePlayerInfo {
  playerId: string;
  name: string;
  color: PlayerColor;
  connected: boolean;
}

export interface RoomSnapshot {
  roomCode: string;
  status: 'waiting' | 'playing';
  players: {
    white: OnlinePlayerInfo | null;
    black: OnlinePlayerInfo | null;
  };
  match: MatchState;
  rematchVotes: { white: boolean; black: boolean };
}

export type ClientMessage =
  | {
      type: 'create_room';
      playerId: string;
      playerName: string;
      targetScore: number;
    }
  | {
      type: 'join_room';
      roomCode: string;
      playerId: string;
      playerName: string;
    }
  | {
      type: 'quick_match';
      playerId: string;
      playerName: string;
      targetScore: number;
    }
  | { type: 'cancel_quick_match'; playerId: string }
  | { type: 'roll_opening' }
  | { type: 'roll_dice' }
  | { type: 'move'; move: MoveStep }
  | { type: 'move_chain'; moves: MoveStep[] }
  | { type: 'undo' }
  | { type: 'swap_dice' }
  | { type: 'confirm_turn' }
  | { type: 'offer_double' }
  | { type: 'respond_double'; accept: boolean }
  | { type: 'resign_round' }
  | { type: 'next_round' }
  | { type: 'request_rematch' }
  | {
      type: 'send_reaction';
      kind: 'quick' | 'sticker';
      stickerId?: string;
      emoji?: string;
      text: string;
    }
  | { type: 'leave_room' }
  | { type: 'ping' };

export type ServerMessage =
  | {
      type: 'room_joined';
      room: RoomSnapshot;
      yourColor: PlayerColor;
    }
  | {
      type: 'room_updated';
      room: RoomSnapshot;
    }
  | {
      type: 'quick_match_waiting';
      queueSize: number;
    }
  | {
      type: 'reaction';
      reaction: ReactionPayload;
    }
  | {
      type: 'error';
      code: string;
      message: string;
    }
  | { type: 'pong' };
```

---

### `src/game/i18n.ts`
```ts
export type Lang = 'fa' | 'en';

export const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function formatNum(value: number | string, lang: Lang): string {
  const str = String(value);
  if (lang === 'en') return str;
  return str.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export const TRANSLATIONS = {
  fa: {
    appTitle: 'تخته نرد شاهانه',
    appSubtitle: 'تخت جمشید · اصیل، سریع و آنلاین',
    playVsBot: 'بازی با حریف هوشمند',
    playOnline: 'دو نفره آنلاین (بدون سرور)',
    playLocal: 'دو نفره روی یک گوشی',
    matchLength: 'تعداد دست',
    singleGame: 'تک دست',
    pointsMatch: (n: number) => `${formatNum(n, 'fa')} امتیاز`,
    difficulty: 'سطح هوش مصنوعی',
    diffEasy: 'مبتدی',
    diffMedium: 'حرفه‌ای',
    diffHard: 'استاد تخته',
    turnTimerLabel: 'زمان هر نوبت',
    timerOff: 'نامحدود',
    timerSec: (s: number) => `${formatNum(s, 'fa')} ثانیه`,
    footerHint: 'لمس مهره برای حرکت · کلید Enter شروع · کلید P توقف',
    you: 'شما',
    botName: 'استاد نرد',
    playerWhite: 'مهره عاجی',
    playerBlack: 'مهره سنگی',
    player1: 'بازیکن ۱',
    player2: 'بازیکن ۲',
    pip: 'پیپ',
    score: 'امتیاز',
    round: 'دست',
    cube: 'داو',
    crawfordBadge: 'بازی کرافورد',
    rollDice: 'ریختن تاس',
    confirmTurn: 'تأیید نوبت',
    bearOffNow: 'جمع کردن مهره',
    borneOffShort: 'خارج',
    undo: 'برگشت',
    double: 'داو',
    stickers: 'استیکر',
    swapDice: 'جابجایی تاس',
    fullscreenEnter: 'تمام صفحه',
    fullscreenExit: 'خروج از تمام صفحه',
    rotateTitle: 'گوشی را افقی بچرخانید',
    rotateDesc:
      'برای تجربه واقعی تخته نرد هخامنشی بدون حاشیه و با مهره‌های بزرگ، حالت افقی تمام‌صفحه را فعال کنید.',
    rotateFullscreenCta: 'تمام صفحه و چرخش افقی',
    continuePortrait: 'ادامه در حالت عمودی',
    noMoves: 'حرکتی ممکن نیست! نوبت به حریف می‌رسد',
    yourTurnRoll: 'نوبت شماست — تاس بریزید',
    yourTurnMove: 'مهره‌ای را برای حرکت انتخاب کنید',
    mustEnterBar: 'ابتدا باید مهره خورده شده را وارد کنید',
    botThinking: 'حریف در حال فکر کردن...',
    opponentTurn: 'نوبت حریف آنلاین...',
    waitingOpponent: 'در انتظار پیوستن حریف...',
    opponentOffline: 'ارتباط حریف قطع شد...',
    timeOutAuto: 'زمان نوبت تمام شد — حرکت خودکار انجام شد',
    openingRoll: (w: number, b: number, starter: string) =>
      `تاس شروع: عاجی ${formatNum(w, 'fa')} — سنگی ${formatNum(b, 'fa')} · شروع با ${starter}`,
    // Doubling modal
    doubleOfferedTitle: 'پیشنهاد داو!',
    doubleOfferedDesc: (who: string, nextVal: number) =>
      `${who} پیشنهاد افزایش ارزش دست به ${formatNum(nextVal, 'fa')}× را داده است.`,
    acceptDouble: 'قبول داو',
    dropDouble: 'تسلیم این دست',
    waitingDoubleResp: 'در انتظار پاسخ حریف به پیشنهاد داو...',
    // Victory / Round Over
    youWonMatch: 'قهرمان مسابقه شدید!',
    youLostMatch: 'مسابقه به پایان رسید',
    roundWonTitle: (winnerName: string) => `${winnerName} برنده دست شد!`,
    winNormal: 'برد عادی (×۱)',
    winGammon: 'مارس شد! (×۲)',
    winBackgammon: 'سیاه مارس! (×۳)',
    winByDrop: 'برد با انصراف از داو',
    winByResign: 'برد با تسلیم حریف',
    pointsEarned: 'امتیاز این دست',
    matchScore: 'نتیجه کل',
    remainingPips: 'پیپ حریف',
    nextRound: 'شروع دست بعدی',
    playAgain: 'بازی مجدد',
    rematchRequested: 'در انتظار تأیید بازی مجدد از حریف...',
    backToTitle: 'بازگشت به منو',
    // Online Lobby (Serverless P2P)
    onlineTitle: 'دو نفره آنلاین (بدون سرور)',
    onlineP2pNote:
      'اتصال مستقیم دو گوشی با کد اتاق و لینک دعوت — ۱۰۰٪ رایگان و سازگار با GitHub Pages',
    yourName: 'نام شما',
    yourNamePlaceholder: 'مثلاً آرش یا سارا',
    createRoom: 'ساخت اتاق جدید و دریافت کد',
    joinRoom: 'ورود به اتاق دوستت با کد',
    roomCodePlaceholder: 'کد ۴ رقمی (مثلاً ۴۸۲۱)',
    joinBtn: 'ورود',
    roomReadyTitle: 'اتاق شما آماده است!',
    roomCodeLabel: 'کد ۴ رقمی اتاق',
    shareInvite: 'ارسال لینک دعوت (تلگرام / واتساپ)',
    copyCode: 'کپی کد',
    copyLink: 'کپی لینک',
    copied: 'کپی شد!',
    shareHint:
      'لینک یا کد را برای دوستت بفرست و همین صفحه را باز نگه دار تا مستقیم وصل شود.',
    connectingServer: 'در حال آماده‌سازی اتصال مستقیم...',
    serverDisconnected: 'ارتباط مستقیم قطع شد',
    leaveRoom: 'لغو و خروج از اتاق',
    // Friends & Invites (Serverless P2P)
    friendsBtn: 'دوستان و دعوت بازی',
    friendsTitle: 'دوستان و درخواست‌ها',
    tabFriends: 'دوستان من',
    tabRequests: 'درخواست‌ها',
    tabQuickRoom: 'اتاق سریع',
    myFriendCodeLabel: 'کد دوستی دائمی شما',
    copyFriendLink: 'لینک افزودن دوست',
    addFriendPlaceholder: 'کد ۶ رقمی دوستت را وارد کن...',
    sendFriendRequest: 'ارسال درخواست',
    friendRequestSent: 'درخواست دوستی ارسال شد!',
    friendAddedDirect: 'به لیست دوستان اضافه شد (در انتظار آنلاین شدن)',
    friendOnline: 'آنلاین',
    friendOffline: 'آفلاین',
    inviteToPlay: 'دعوت به بازی',
    inviteSent: 'دعوت ارسال شد...',
    removeFriend: 'حذف دوست',
    noFriendsYet: 'هنوز دوستی اضافه نکرده‌اید. کد دوستی خود را بفرستید یا کد دوستتان را وارد کنید!',
    noRequestsYet: 'درخواست جدیدی ندارید.',
    incomingFriendReq: 'درخواست دوستی جدید',
    incomingGameInvite: 'دعوت به مسابقه تخته نرد!',
    acceptFriend: 'قبول دوستی',
    acceptGameInvite: 'قبول و شروع بازی',
    declineReq: 'رد کردن',
    refreshOnline: 'بروزرسانی وضعیت آنلاین',
    cameraToggle: 'تغییر زاویه سه‌بعدی',
    camera3D: 'نمای سه‌بعدی',
    cameraTop: 'نمای بالا',
    quickBanter: 'کل‌کل سریع',
    // Settings / Pause
    pauseTitle: 'تنظیمات و توقف',
    resume: 'ادامه بازی',
    restartMatch: 'شروع مجدد مسابقه',
    resignHand: 'تسلیم این دست',
    boardTheme: 'طرح تخته',
    themeCyrus: 'کوروش هخامنشی',
    themeEmerald: 'مخمل زمردی',
    themeMarble: 'سنگ تخت‌جمشید',
    soundEffects: 'افکت‌های صوتی چوب و تاس',
    autoConfirm: 'تأیید خودکار پایان حرکت',
    languageLabel: 'زبان بازی',
    rulesTitle: 'خلاصه قوانین رسمی تخته نرد',
    rulesList: [
      'عاجی از خانه ۲۴ به سمت ۱ و سنگی از ۱ به سمت ۲۴ حرکت می‌کند.',
      'هر بازیکن در نوبت خود فقط یک‌بار تاس می‌ریزد؛ جفت یعنی ۴ حرکت.',
      'در صورت امکان استفاده از هر دو تاس، بازی هر دو الزامی است؛ اگر فقط یکی ممکن باشد، تاس بزرگ‌تر الزامی است.',
      'نشستن روی مهره تک حریف آن را می‌زند و باید قبل از هر حرکت دیگری از وسط (بار) وارد شود.',
      'با رسیدن همه ۱۵ مهره به خانه خودتان، جمع‌آوری باز می‌شود (عدد بزرگ‌تر از بالاترین خانه جمع می‌کند).',
      'مارس (×۲)، سیاه‌مارس (×۳)، تاس داو و قانون کرافورد کاملاً رعایت شده‌اند.',
    ],
    // Stickers & Reactions
    reactionsTitle: 'ری‌اکشن و پک استیکر',
    quickReactions: 'ری‌اکشن سریع',
    close: 'بستن',
    pointAria: (p: number, count: number, colorLabel: string) =>
      count > 0 ? `خانه ${p}، ${count} مهره ${colorLabel}` : `خانه ${p}، خالی`,
    barAria: (colorLabel: string, count: number) =>
      `مهره خورده ${colorLabel}، تعداد ${count}`,
    bearOffAria: (colorLabel: string, count: number) =>
      `جمع‌آوری مهره ${colorLabel}، ${count} از ۱۵`,
    stickerCaptions: {
      st_chay: 'چایی دم کشید!',
      st_dice_king: 'سلطان جفت شش!',
      st_tea_master: 'استاد تخته‌ام!',
      st_shocked_cat: 'وای زدی منو!',
      st_samovar: 'صفا باشه!',
      st_clap_star: 'دست‌مریزاد!',
      st_lucky: 'شانس آوردی!',
      st_mars: 'مارس نشی!',
      st_think: 'فکر کن عمو!',
      st_go: 'بزن بریم!',
      st_nazar: 'چشم نخوری!',
      st_oops: 'ای وای سوختم!',
      st_hero: 'پهلوان میدان!',
      st_gold_dice: 'تاس طلایی!',
      st_khatam: 'خاتم پیروزی!',
      st_destiny: 'تقدیر نرد!',
      st_shield: 'خانه بسته شد!',
      st_salute: 'نوش جان!',
    } as Record<string, string>,
    packTitles: {
      teahouse: 'قهوه‌خانه',
      banter: 'کل‌کل نرد',
      royal: 'تاج و خاتم',
    } as Record<string, string>,
    quickLabels: {
      qr_fire: 'عجب حرکتی!',
      qr_sixes: 'جفت شش!',
      qr_laugh: 'ای بابا!',
      qr_clap: 'آفرین!',
      qr_shock: 'وای مارس!',
      qr_tea: 'چایی بیار!',
    } as Record<string, string>,
  },
  en: {
    appTitle: 'Royal Takhteh Nard',
    appSubtitle: 'Persepolis Edition · Authentic & Serverless',
    playVsBot: 'Play vs Smart AI',
    playOnline: 'Online 2-Player (Serverless)',
    playLocal: 'Pass & Play (Same Device)',
    matchLength: 'Match Length',
    singleGame: '1 Pt',
    pointsMatch: (n: number) => `${n} Pts`,
    difficulty: 'AI Difficulty',
    diffEasy: 'Casual',
    diffMedium: 'Pro',
    diffHard: 'Master',
    turnTimerLabel: 'Turn Clock',
    timerOff: 'No Limit',
    timerSec: (s: number) => `${s}s`,
    footerHint: 'Tap checker to move · Enter to Start · P to Pause',
    you: 'You',
    botName: 'Nard Master',
    playerWhite: 'Ivory',
    playerBlack: 'Obsidian',
    player1: 'Player 1',
    player2: 'Player 2',
    pip: 'PIP',
    score: 'Score',
    round: 'Game',
    cube: 'Cube',
    crawfordBadge: 'Crawford Game',
    rollDice: 'Roll Dice',
    confirmTurn: 'Confirm',
    bearOffNow: 'Bear Off',
    borneOffShort: 'Off',
    undo: 'Undo',
    double: 'Double',
    stickers: 'Stickers',
    swapDice: 'Swap Dice',
    fullscreenEnter: 'Fullscreen',
    fullscreenExit: 'Exit Fullscreen',
    rotateTitle: 'Rotate to Landscape',
    rotateDesc:
      'For full-size Persepolis checkers and zero-margin gameplay on mobile, switch to landscape fullscreen.',
    rotateFullscreenCta: 'Fullscreen & Rotate',
    continuePortrait: 'Continue in Portrait',
    noMoves: 'No legal moves! Turn passes to opponent',
    yourTurnRoll: 'Your turn — Roll the dice',
    yourTurnMove: 'Select a checker to move',
    mustEnterBar: 'You must re-enter your checker from the bar first',
    botThinking: 'Opponent is thinking...',
    opponentTurn: 'Opponent’s turn...',
    waitingOpponent: 'Waiting for opponent to join...',
    opponentOffline: 'Opponent disconnected...',
    timeOutAuto: 'Time expired — automatic legal move played',
    openingRoll: (w: number, b: number, starter: string) =>
      `Opening Roll: Ivory ${w} — Obsidian ${b} · ${starter} starts`,
    doubleOfferedTitle: 'Doubling Cube Offered!',
    doubleOfferedDesc: (who: string, nextVal: number) =>
      `${who} offers to raise the game stake to ${nextVal}×.`,
    acceptDouble: 'Take Double',
    dropDouble: 'Drop Game',
    waitingDoubleResp: 'Waiting for opponent’s response...',
    youWonMatch: 'Match Victory!',
    youLostMatch: 'Match Finished',
    roundWonTitle: (winnerName: string) => `${winnerName} Wins the Game!`,
    winNormal: 'Single Win (×1)',
    winGammon: 'Gammon! (×2)',
    winBackgammon: 'Backgammon! (×3)',
    winByDrop: 'Won by Double Drop',
    winByResign: 'Won by Resignation',
    pointsEarned: 'Points Won',
    matchScore: 'Match Score',
    remainingPips: 'Opp. Pips',
    nextRound: 'Next Game',
    playAgain: 'Play Again',
    rematchRequested: 'Waiting for opponent rematch vote...',
    backToTitle: 'Main Menu',
    onlineTitle: 'Online 2-Player (Serverless)',
    onlineP2pNote:
      'Direct peer-to-peer connection via 4-digit room code — 100% static GitHub Pages compatible.',
    yourName: 'Your Nickname',
    yourNamePlaceholder: 'e.g. Arash or Sara',
    createRoom: 'Create Room & Get Code',
    joinRoom: 'Join Friend’s Room',
    roomCodePlaceholder: '4-digit code (e.g. 4821)',
    joinBtn: 'Join',
    roomReadyTitle: 'Your Room Is Ready!',
    roomCodeLabel: '4-Digit Room Code',
    shareInvite: 'Share Invite Link',
    copyCode: 'Copy Code',
    copyLink: 'Copy Link',
    copied: 'Copied!',
    shareHint:
      'Send this link or code to your friend and keep this window open until they connect.',
    connectingServer: 'Establishing direct P2P connection...',
    serverDisconnected: 'Direct connection lost',
    leaveRoom: 'Cancel & Leave Room',
    // Friends & Invites (Serverless P2P)
    friendsBtn: 'Friends & Invites',
    friendsTitle: 'Friends & Requests',
    tabFriends: 'Friends',
    tabRequests: 'Requests',
    tabQuickRoom: 'Quick Room',
    myFriendCodeLabel: 'Your Permanent Friend Code',
    copyFriendLink: 'Share Friend Link',
    addFriendPlaceholder: 'Enter 6-digit friend code...',
    sendFriendRequest: 'Add Friend',
    friendRequestSent: 'Friend request sent!',
    friendAddedDirect: 'Saved to Friends (will sync when online)',
    friendOnline: 'Online',
    friendOffline: 'Offline',
    inviteToPlay: 'Invite to Play',
    inviteSent: 'Invite sent...',
    removeFriend: 'Remove',
    noFriendsYet: 'No friends yet. Share your code or add a friend by their 6-digit code!',
    noRequestsYet: 'No pending requests.',
    incomingFriendReq: 'New Friend Request',
    incomingGameInvite: 'Backgammon Match Invite!',
    acceptFriend: 'Accept',
    acceptGameInvite: 'Accept & Play',
    declineReq: 'Decline',
    refreshOnline: 'Refresh online status',
    cameraToggle: 'Toggle 3D Camera',
    camera3D: '3D Angle',
    cameraTop: 'Top View',
    quickBanter: 'Quick Banter',
    pauseTitle: 'Settings & Pause',
    resume: 'Resume Game',
    restartMatch: 'Restart Match',
    resignHand: 'Resign Hand',
    boardTheme: 'Board Finish',
    themeCyrus: 'Cyrus Persepolis',
    themeEmerald: 'Royal Emerald',
    themeMarble: 'Persepolis Stone',
    soundEffects: 'Wood & Dice Sound FX',
    autoConfirm: 'Auto-confirm end of turn',
    languageLabel: 'Language',
    rulesTitle: 'Official Backgammon Rules',
    rulesList: [
      'Ivory moves 24 → 1; Obsidian moves 1 → 24.',
      'Each player rolls once per turn; doubles grant 4 moves.',
      'Must play both dice if possible; if only one can be played, must play the higher die.',
      'Landing on a single opponent checker hits it to the bar; bar checkers must re-enter first.',
      'Bear off once all 15 checkers reach your home board.',
      'Includes Gammon (×2), Backgammon (×3), Doubling Cube, and official Crawford Rule.',
    ],
    reactionsTitle: 'Reactions & Sticker Packs',
    quickReactions: 'Quick Reactions',
    close: 'Close',
    pointAria: (p: number, count: number, colorLabel: string) =>
      count > 0 ? `Point ${p}, ${count} ${colorLabel} checkers` : `Point ${p}, empty`,
    barAria: (colorLabel: string, count: number) =>
      `${colorLabel} bar, ${count} checkers`,
    bearOffAria: (colorLabel: string, count: number) =>
      `${colorLabel} bear-off tray, ${count} of 15`,
    stickerCaptions: {
      st_chay: 'Tea is Ready!',
      st_dice_king: 'Double Six King!',
      st_tea_master: 'Board Master!',
      st_shocked_cat: 'Wait, You Hit Me?!',
      st_samovar: 'Cheers & Vibes!',
      st_clap_star: 'Well Played!',
      st_lucky: 'Pure Luck!',
      st_mars: 'Watch the Gammon!',
      st_think: 'Think Faster!',
      st_go: 'Let’s Roll!',
      st_nazar: 'No Evil Eye!',
      st_oops: 'Ouch, Burned!',
      st_hero: 'Champion!',
      st_gold_dice: 'Golden Dice!',
      st_khatam: 'Royal Seal!',
      st_destiny: 'Fate of Nard!',
      st_shield: 'Prime Locked!',
      st_salute: 'Respect!',
    } as Record<string, string>,
    packTitles: {
      teahouse: 'Tea House',
      banter: 'Banter',
      royal: 'Royal Seal',
    } as Record<string, string>,
    quickLabels: {
      qr_fire: 'Great Move!',
      qr_sixes: 'Double Six!',
      qr_laugh: 'Haha Oops!',
      qr_clap: 'Bravo!',
      qr_shock: 'No Way!',
      qr_tea: 'Tea Time!',
    } as Record<string, string>,
  },
};

export type TranslationDict = typeof TRANSLATIONS.fa;
```

---

### `src/game/backgammon.ts`
```ts
import type {
  MatchState,
  MoveStep,
  PlayerColor,
  TurnSnapshot,
  WinType,
} from './types';

export const WHITE_BAR = 25;
export const WHITE_OFF = 0;
export const BLACK_BAR = 0;
export const BLACK_OFF = 25;

export function opponentOf(player: PlayerColor): PlayerColor {
  return player === 'white' ? 'black' : 'white';
}

export function barIndexOf(player: PlayerColor): number {
  return player === 'white' ? WHITE_BAR : BLACK_BAR;
}

export function offIndexOf(player: PlayerColor): number {
  return player === 'white' ? WHITE_OFF : BLACK_OFF;
}

export function createStandardPoints(): number[] {
  const points = new Array<number>(26).fill(0);
  // White moves 24 -> 1 (Home: 1..6)
  points[24] = 2;
  points[13] = 5;
  points[8] = 3;
  points[6] = 5;

  // Black moves 1 -> 24 (Home: 19..24)
  points[1] = -2;
  points[12] = -5;
  points[17] = -3;
  points[19] = -5;

  return points;
}

export function createInitialMatch(targetScore = 3): MatchState {
  return {
    points: createStandardPoints(),
    bar: { white: 0, black: 0 },
    borneOff: { white: 0, black: 0 },
    turn: 'white',
    phase: 'opening',
    dice: null,
    remainingDice: [],
    openingRoll: null,
    turnStartSnapshot: null,
    turnMoves: [],
    noMovesBlocked: false,
    cubeValue: 1,
    cubeOwner: null,
    pendingDoubleFrom: null,
    isCrawfordGame: false,
    crawfordUsed: false,
    targetScore,
    scores: { white: 0, black: 0 },
    roundNumber: 1,
    lastRoundResult: null,
    lastMove: null,
    moveSeq: 0,
    turnId: 1,
    rolledTurnId: 0,
  };
}

export function createNextRound(prev: MatchState): MatchState {
  // Official Crawford Rule: if match >= 3 pts and either player reaches targetScore - 1
  // for the first time, doubling cube is locked for this single Crawford game.
  const someoneAtMatchPoint =
    prev.targetScore >= 3 &&
    (prev.scores.white === prev.targetScore - 1 ||
      prev.scores.black === prev.targetScore - 1);
  const triggerCrawford = !prev.crawfordUsed && someoneAtMatchPoint;
  const crawfordUsed = prev.crawfordUsed || triggerCrawford;

  return {
    ...createInitialMatch(prev.targetScore),
    scores: { ...prev.scores },
    roundNumber: prev.roundNumber + 1,
    isCrawfordGame: triggerCrawford,
    crawfordUsed,
    moveSeq: prev.moveSeq,
    turnId: prev.turnId + 1,
    rolledTurnId: 0,
  };
}

export function cloneSnapshot(state: MatchState): TurnSnapshot {
  return {
    points: [...state.points],
    bar: { ...state.bar },
    borneOff: { ...state.borneOff },
    remainingDice: [...state.remainingDice],
  };
}

export function countAtPoint(
  points: number[],
  point: number,
  player: PlayerColor
): number {
  if (point < 1 || point > 24) return 0;
  const val = points[point];
  return player === 'white' ? (val > 0 ? val : 0) : val < 0 ? -val : 0;
}

export function isPointOpenFor(
  points: number[],
  point: number,
  player: PlayerColor
): boolean {
  if (point < 1 || point > 24) return false;
  const opp = opponentOf(player);
  return countAtPoint(points, point, opp) <= 1;
}

export function isPointBlotFor(
  points: number[],
  point: number,
  player: PlayerColor
): boolean {
  if (point < 1 || point > 24) return false;
  const opp = opponentOf(player);
  return countAtPoint(points, point, opp) === 1;
}

export function allCheckersInHome(
  points: number[],
  bar: { white: number; black: number },
  player: PlayerColor
): boolean {
  if (bar[player] > 0) return false;
  if (player === 'white') {
    for (let p = 7; p <= 24; p++) {
      if (points[p] > 0) return false;
    }
    return true;
  } else {
    for (let p = 1; p <= 18; p++) {
      if (points[p] < 0) return false;
    }
    return true;
  }
}

export function highestOccupiedHomePoint(
  points: number[],
  player: PlayerColor
): number {
  if (player === 'white') {
    for (let p = 6; p >= 1; p--) {
      if (points[p] > 0) return p;
    }
    return 0;
  } else {
    for (let p = 19; p <= 24; p++) {
      if (points[p] < 0) return p;
    }
    return 0;
  }
}

export function getPipCount(
  state: Pick<MatchState, 'points' | 'bar'>,
  player: PlayerColor
): number {
  let pips = 0;
  if (player === 'white') {
    pips += state.bar.white * 25;
    for (let p = 1; p <= 24; p++) {
      if (state.points[p] > 0) {
        pips += state.points[p] * p;
      }
    }
  } else {
    pips += state.bar.black * 25;
    for (let p = 1; p <= 24; p++) {
      if (state.points[p] < 0) {
        pips += -state.points[p] * (25 - p);
      }
    }
  }
  return pips;
}

/**
 * Generates all immediately legal single-die moves for `player` using `die`,
 * ignoring higher-order multi-die constraints (those are enforced by `getMaxLegalMoves`).
 */
export function getRawLegalSingleMoves(
  points: number[],
  bar: { white: number; black: number },
  player: PlayerColor,
  die: number
): MoveStep[] {
  const moves: MoveStep[] = [];
  const barIdx = barIndexOf(player);
  const offIdx = offIndexOf(player);

  // Rule 1: If player has any checker on the bar, MUST enter from bar first.
  if (bar[player] > 0) {
    const dest = player === 'white' ? 25 - die : die;
    if (isPointOpenFor(points, dest, player)) {
      moves.push({
        from: barIdx,
        to: dest,
        die,
        isHit: isPointBlotFor(points, dest, player),
      });
    }
    return moves;
  }

  const canBearOff = allCheckersInHome(points, bar, player);
  const highestHome = canBearOff ? highestOccupiedHomePoint(points, player) : 0;

  for (let p = 1; p <= 24; p++) {
    if (countAtPoint(points, p, player) === 0) continue;

    if (player === 'white') {
      const target = p - die;
      if (target >= 1) {
        if (isPointOpenFor(points, target, 'white')) {
          moves.push({
            from: p,
            to: target,
            die,
            isHit: isPointBlotFor(points, target, 'white'),
          });
        }
      } else if (canBearOff) {
        // Exact bear-off OR overshoot from highest occupied home point
        if (target === 0 || (target < 0 && p === highestHome)) {
          moves.push({
            from: p,
            to: offIdx,
            die,
            isHit: false,
          });
        }
      }
    } else {
      const target = p + die;
      if (target <= 24) {
        if (isPointOpenFor(points, target, 'black')) {
          moves.push({
            from: p,
            to: target,
            die,
            isHit: isPointBlotFor(points, target, 'black'),
          });
        }
      } else if (canBearOff) {
        // Black home is 19..24; distance to off is (25 - p)
        // Overshoot allowed if p is the furthest checker from off (lowest index in 19..24)
        if (target === 25 || (target > 25 && p === highestHome)) {
          moves.push({
            from: p,
            to: offIdx,
            die,
            isHit: false,
          });
        }
      }
    }
  }

  return moves;
}

interface SimBoard {
  points: number[];
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
}

function applyMoveOnSim(
  board: SimBoard,
  player: PlayerColor,
  move: MoveStep
): SimBoard {
  const points = [...board.points];
  const bar = { ...board.bar };
  const borneOff = { ...board.borneOff };
  const opp = opponentOf(player);
  const sign = player === 'white' ? 1 : -1;

  if (move.from === barIndexOf(player)) {
    bar[player] -= 1;
  } else {
    points[move.from] -= sign;
  }

  if (move.to === offIndexOf(player)) {
    borneOff[player] += 1;
  } else {
    if (countAtPoint(points, move.to, opp) === 1) {
      points[move.to] = 0;
      bar[opp] += 1;
    }
    points[move.to] += sign;
  }

  return { points, bar, borneOff };
}

function removeOneDie(dice: number[], die: number): number[] {
  const idx = dice.indexOf(die);
  if (idx === -1) return dice;
  return [...dice.slice(0, idx), ...dice.slice(idx + 1)];
}

function boardSignature(board: SimBoard, remainingDice: number[]): string {
  const sortedDice = [...remainingDice].sort((a, b) => a - b).join(',');
  return `${board.points.join(',')}|${board.bar.white},${board.bar.black}|${board.borneOff.white},${board.borneOff.black}|${sortedDice}`;
}

/**
 * Official tournament Backgammon legal move filter:
 * 1. Must play the maximum possible number of dice from the current state.
 * 2. If only 1 of 2 distinct remaining dice can be played (max depth = 1),
 *    the player MUST play the higher die.
 */
export function getMaxLegalMoves(
  state: Pick<MatchState, 'points' | 'bar' | 'borneOff' | 'remainingDice'>,
  player: PlayerColor
): MoveStep[] {
  const remaining = state.remainingDice;
  if (remaining.length === 0) return [];

  const uniqueDice = Array.from(new Set(remaining));
  const memo = new Map<string, number>();

  function maxPlayableCount(board: SimBoard, dice: number[]): number {
    if (dice.length === 0 || board.borneOff[player] === 15) return 0;
    const key = boardSignature(board, dice);
    const cached = memo.get(key);
    if (cached !== undefined) return cached;

    let best = 0;
    const distinct = Array.from(new Set(dice));
    for (const d of distinct) {
      const candidates = getRawLegalSingleMoves(board.points, board.bar, player, d);
      for (const m of candidates) {
        const nextBoard = applyMoveOnSim(board, player, m);
        const nextDice = removeOneDie(dice, d);
        const count = 1 + maxPlayableCount(nextBoard, nextDice);
        if (count > best) {
          best = count;
          if (best === dice.length) {
            memo.set(key, best);
            return best;
          }
        }
      }
    }

    memo.set(key, best);
    return best;
  }

  const rootBoard: SimBoard = {
    points: state.points,
    bar: state.bar,
    borneOff: state.borneOff,
  };

  interface ScoredCandidate {
    move: MoveStep;
    totalPlayable: number;
  }

  const allScored: ScoredCandidate[] = [];
  let globalMax = 0;

  for (const d of uniqueDice) {
    const raw = getRawLegalSingleMoves(state.points, state.bar, player, d);
    for (const m of raw) {
      const nextBoard = applyMoveOnSim(rootBoard, player, m);
      const nextDice = removeOneDie(remaining, d);
      const total = 1 + maxPlayableCount(nextBoard, nextDice);
      if (total > globalMax) globalMax = total;
      allScored.push({ move: m, totalPlayable: total });
    }
  }

  if (globalMax === 0) return [];

  let bestMoves = allScored
    .filter((c) => c.totalPlayable === globalMax)
    .map((c) => c.move);

  // Rule 2: If only 1 die can be played out of 2 distinct remaining dice, MUST use the higher die.
  if (globalMax === 1 && uniqueDice.length === 2) {
    const maxDie = Math.max(...bestMoves.map((m) => m.die));
    bestMoves = bestMoves.filter((m) => m.die === maxDie);
  }

  // Deduplicate identical (from, to) when multiple dice produce the same bear-off target
  // Keep the smaller die if bearing off? Actually in official rules either die is valid if max depth is equal,
  // but keeping distinct (from, to, die) sorted by die ascending makes selection clean.
  return bestMoves;
}

export function evaluateWinType(
  state: Pick<MatchState, 'points' | 'bar' | 'borneOff'>,
  winner: PlayerColor
): WinType {
  const loser = opponentOf(winner);
  if (state.borneOff[loser] > 0) return 'normal';

  // Loser has 0 checkers borne off -> at least Gammon (مارس)
  if (state.bar[loser] > 0) return 'backgammon';

  // Check if loser still has any checker inside winner's home board
  if (winner === 'white') {
    for (let p = 1; p <= 6; p++) {
      if (state.points[p] < 0) return 'backgammon';
    }
  } else {
    for (let p = 19; p <= 24; p++) {
      if (state.points[p] > 0) return 'backgammon';
    }
  }

  return 'gammon';
}

export function winTypeMultiplier(winType: WinType): number {
  if (winType === 'backgammon') return 3;
  if (winType === 'gammon') return 2;
  return 1;
}

export function rollDieRandom(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function applyOpeningRoll(
  state: MatchState,
  whiteDie: number,
  blackDie: number
): MatchState {
  if (whiteDie === blackDie) {
    return {
      ...state,
      phase: 'opening',
      openingRoll: { white: whiteDie, black: blackDie, tied: true },
      dice: [whiteDie, blackDie],
      remainingDice: [],
    };
  }

  const starter: PlayerColor = whiteDie > blackDie ? 'white' : 'black';
  const dice: [number, number] = [whiteDie, blackDie];
  const remainingDice = [whiteDie, blackDie];

  const base: MatchState = {
    ...state,
    turn: starter,
    phase: 'moving',
    dice,
    remainingDice,
    openingRoll: { white: whiteDie, black: blackDie, tied: false },
    turnMoves: [],
    noMovesBlocked: false,
    rolledTurnId: state.turnId,
  };

  return {
    ...base,
    turnStartSnapshot: cloneSnapshot(base),
  };
}

export function applyRollDice(
  state: MatchState,
  d1: number,
  d2: number
): MatchState {
  // Strict ironclad guard: cannot roll unless in rolling phase AND not already rolled this turn!
  if (state.phase !== 'rolling' || state.rolledTurnId === state.turnId) {
    return state;
  }
  const remainingDice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];

  const next: MatchState = {
    ...state,
    phase: 'moving',
    dice: [d1, d2],
    remainingDice,
    turnMoves: [],
    noMovesBlocked: false,
    rolledTurnId: state.turnId,
  };

  const snapshot = cloneSnapshot(next);
  const legal = getMaxLegalMoves(next, next.turn);

  return {
    ...next,
    turnStartSnapshot: snapshot,
    noMovesBlocked: legal.length === 0,
  };
}

export function applyMove(state: MatchState, move: MoveStep): MatchState {
  if (state.phase !== 'moving') return state;

  const legal = getMaxLegalMoves(state, state.turn);
  const matched = legal.find(
    (m) => m.from === move.from && m.to === move.to && m.die === move.die
  );
  if (!matched) return state;

  const player = state.turn;
  const sim = applyMoveOnSim(
    { points: state.points, bar: state.bar, borneOff: state.borneOff },
    player,
    matched
  );
  const remainingDice = removeOneDie(state.remainingDice, matched.die);
  const nextSeq = state.moveSeq + 1;

  // Check if player just bore off all 15 checkers!
  if (sim.borneOff[player] === 15) {
    const winType = evaluateWinType(sim, player);
    const pointsAwarded = state.cubeValue * winTypeMultiplier(winType);
    const nextScores = {
      ...state.scores,
      [player]: state.scores[player] + pointsAwarded,
    };
    const matchOver = nextScores[player] >= state.targetScore;

    return {
      ...state,
      points: sim.points,
      bar: sim.bar,
      borneOff: sim.borneOff,
      remainingDice: [],
      turnMoves: [...state.turnMoves, matched],
      phase: matchOver ? 'match_over' : 'round_over',
      scores: nextScores,
      lastRoundResult: {
        winner: player,
        winType,
        pointsAwarded,
        matchOver,
        matchWinner: matchOver ? player : null,
      },
      lastMove: {
        from: matched.from,
        to: matched.to,
        player,
        isHit: matched.isHit,
        seq: nextSeq,
      },
      moveSeq: nextSeq,
      noMovesBlocked: false,
    };
  }

  const nextState: MatchState = {
    ...state,
    points: sim.points,
    bar: sim.bar,
    borneOff: sim.borneOff,
    remainingDice,
    turnMoves: [...state.turnMoves, matched],
    lastMove: {
      from: matched.from,
      to: matched.to,
      player,
      isHit: matched.isHit,
      seq: nextSeq,
    },
    moveSeq: nextSeq,
    noMovesBlocked: false,
  };

  return nextState;
}

export function undoLastMove(state: MatchState): MatchState {
  if (
    state.phase !== 'moving' ||
    !state.turnStartSnapshot ||
    state.turnMoves.length === 0
  ) {
    return state;
  }

  const keepMoves = state.turnMoves.slice(0, -1);
  let rebuilt: MatchState = {
    ...state,
    points: [...state.turnStartSnapshot.points],
    bar: { ...state.turnStartSnapshot.bar },
    borneOff: { ...state.turnStartSnapshot.borneOff },
    remainingDice: [...state.turnStartSnapshot.remainingDice],
    turnMoves: [],
    noMovesBlocked: false,
    lastMove: null,
  };

  for (const m of keepMoves) {
    rebuilt = applyMove(rebuilt, m);
  }

  return rebuilt;
}

export function undoAllTurnMoves(state: MatchState): MatchState {
  if (
    state.phase !== 'moving' ||
    !state.turnStartSnapshot ||
    state.turnMoves.length === 0
  ) {
    return state;
  }

  return {
    ...state,
    points: [...state.turnStartSnapshot.points],
    bar: { ...state.turnStartSnapshot.bar },
    borneOff: { ...state.turnStartSnapshot.borneOff },
    remainingDice: [...state.turnStartSnapshot.remainingDice],
    turnMoves: [],
    noMovesBlocked: false,
    lastMove: null,
  };
}

export function swapDiceOrder(state: MatchState): MatchState {
  if (state.phase !== 'moving' || !state.dice) return state;
  const [a, b] = state.dice;
  if (a === b) return state;
  const nextRemaining =
    state.remainingDice.length === 2
      ? [state.remainingDice[1], state.remainingDice[0]]
      : state.remainingDice;
  return {
    ...state,
    dice: [b, a],
    remainingDice: nextRemaining,
  };
}

export function canConfirmTurn(state: MatchState): boolean {
  if (state.phase !== 'moving') return false;
  return getMaxLegalMoves(state, state.turn).length === 0;
}

export function confirmTurn(state: MatchState): MatchState {
  if (!canConfirmTurn(state)) return state;
  return {
    ...state,
    turn: opponentOf(state.turn),
    phase: 'rolling',
    dice: null,
    remainingDice: [],
    turnStartSnapshot: null,
    turnMoves: [],
    noMovesBlocked: false,
    turnId: state.turnId + 1,
  };
}

export function canOfferDouble(state: MatchState, player: PlayerColor): boolean {
  if (state.phase !== 'rolling') return false;
  if (state.isCrawfordGame) return false;
  if (state.turn !== player) return false;
  if (state.cubeValue >= 64) return false;
  if (state.cubeOwner !== null && state.cubeOwner !== player) return false;
  return true;
}

export function resignRound(state: MatchState, resigner: PlayerColor): MatchState {
  if (state.phase === 'round_over' || state.phase === 'match_over') return state;
  const winner = opponentOf(resigner);
  const pointsAwarded = state.cubeValue;
  const nextScores = {
    ...state.scores,
    [winner]: state.scores[winner] + pointsAwarded,
  };
  const matchOver = nextScores[winner] >= state.targetScore;
  return {
    ...state,
    phase: matchOver ? 'match_over' : 'round_over',
    pendingDoubleFrom: null,
    remainingDice: [],
    scores: nextScores,
    lastRoundResult: {
      winner,
      winType: 'normal',
      pointsAwarded,
      byResign: true,
      matchOver,
      matchWinner: matchOver ? winner : null,
    },
  };
}

export function offerDouble(state: MatchState, player: PlayerColor): MatchState {
  if (!canOfferDouble(state, player)) return state;
  return {
    ...state,
    phase: 'doubling_offer',
    pendingDoubleFrom: player,
  };
}

export function respondToDouble(state: MatchState, accept: boolean): MatchState {
  if (state.phase !== 'doubling_offer' || !state.pendingDoubleFrom) {
    return state;
  }

  const offerer = state.pendingDoubleFrom;
  const responder = opponentOf(offerer);

  if (accept) {
    return {
      ...state,
      phase: 'rolling',
      cubeValue: state.cubeValue * 2,
      cubeOwner: responder,
      pendingDoubleFrom: null,
    };
  }

  // Responder drops -> offerer wins current cubeValue points
  const pointsAwarded = state.cubeValue;
  const nextScores = {
    ...state.scores,
    [offerer]: state.scores[offerer] + pointsAwarded,
  };
  const matchOver = nextScores[offerer] >= state.targetScore;

  return {
    ...state,
    phase: matchOver ? 'match_over' : 'round_over',
    pendingDoubleFrom: null,
    scores: nextScores,
    lastRoundResult: {
      winner: offerer,
      winType: 'normal',
      pointsAwarded,
      byDrop: true,
      matchOver,
      matchWinner: matchOver ? offerer : null,
    },
  };
}

export interface TargetMoveChain {
  to: number;
  steps: MoveStep[];
  totalPips: number;
  hitsAny: boolean;
}

/**
 * Finds all reachable destinations for a SINGLE checker starting at `from`,
 * including 1-die moves AND legal chained multi-die moves (e.g. die1 + die2,
 * or 2x/3x/4x doubles on the same checker) so mobile users can move a checker
 * across multiple dice in a single tap!
 */
export function getCombinedTargetsFrom(
  state: MatchState,
  from: number
): Map<number, TargetMoveChain> {
  const result = new Map<number, TargetMoveChain>();
  if (state.phase !== 'moving') return result;

  const player = state.turn;
  const offIdx = offIndexOf(player);

  function explore(
    curState: MatchState,
    curPos: number,
    path: MoveStep[]
  ): void {
    if (curState.phase !== 'moving' || curPos === offIdx) return;
    const legal = getMaxLegalMoves(curState, player);
    const fromHere = legal.filter((m) => m.from === curPos);

    for (const step of fromHere) {
      const nextPath = [...path, step];
      const nextState = applyMove(curState, step);
      const totalPips = nextPath.reduce((acc, s) => acc + s.die, 0);
      const hitsAny = nextPath.some((s) => s.isHit);

      const existing = result.get(step.to);
      // Prefer shorter step count; if equal steps, prefer hitting a blot or smaller die
      if (
        !existing ||
        nextPath.length < existing.steps.length ||
        (nextPath.length === existing.steps.length && hitsAny && !existing.hitsAny)
      ) {
        result.set(step.to, {
          to: step.to,
          steps: nextPath,
          totalPips,
          hitsAny,
        });
      }

      if (step.to !== offIdx && nextState.phase === 'moving') {
        explore(nextState, step.to, nextPath);
      }
    }
  }

  explore(state, from, []);
  return result;
}
```

---

### `src/game/backgammon.test.ts`
```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLACK_BAR,
  BLACK_OFF,
  WHITE_BAR,
  WHITE_OFF,
  allCheckersInHome,
  applyMove,
  applyOpeningRoll,
  applyRollDice,
  canConfirmTurn,
  confirmTurn,
  createInitialMatch,
  evaluateWinType,
  getMaxLegalMoves,
  getPipCount,
  offerDouble,
  respondToDouble,
  swapDiceOrder,
  undoLastMove,
} from './backgammon';
import { chooseBotTurn } from './bot';

test('initial board has 15 checkers each and 167 pips each', () => {
  const match = createInitialMatch(3);
  let whiteCount = 0;
  let blackCount = 0;
  for (let p = 1; p <= 24; p++) {
    if (match.points[p] > 0) whiteCount += match.points[p];
    if (match.points[p] < 0) blackCount += -match.points[p];
  }
  assert.equal(whiteCount, 15);
  assert.equal(blackCount, 15);
  assert.equal(getPipCount(match, 'white'), 167);
  assert.equal(getPipCount(match, 'black'), 167);
});

test('opening roll handles tie and higher-die starter', () => {
  const match = createInitialMatch(3);
  const tied = applyOpeningRoll(match, 4, 4);
  assert.equal(tied.phase, 'opening');
  assert.equal(tied.openingRoll?.tied, true);

  const started = applyOpeningRoll(tied, 5, 2);
  assert.equal(started.phase, 'moving');
  assert.equal(started.turn, 'white');
  assert.deepEqual(started.remainingDice, [5, 2]);
});

test('doubles grant 4 moves and undo restores state accurately', () => {
  let match = createInitialMatch(3);
  match = { ...match, phase: 'rolling', turn: 'white' };
  match = applyRollDice(match, 6, 6);
  assert.deepEqual(match.remainingDice, [6, 6, 6, 6]);

  const legal = getMaxLegalMoves(match, 'white');
  const firstMove = legal.find((m) => m.from === 24 && m.to === 18);
  assert.ok(firstMove, 'White should be able to move 24 -> 18 with a 6');

  const afterOne = applyMove(match, firstMove);
  assert.equal(afterOne.points[24], 1);
  assert.equal(afterOne.points[18], 1);
  assert.equal(afterOne.remainingDice.length, 3);

  const undone = undoLastMove(afterOne);
  assert.equal(undone.points[24], 2);
  assert.equal(undone.points[18], 0);
  assert.equal(undone.remainingDice.length, 4);
});

test('bar re-entry is mandatory before any board checker can move', () => {
  const match = createInitialMatch(3);
  match.phase = 'moving';
  match.turn = 'white';
  match.bar.white = 1;
  match.points[24] = 1;
  match.remainingDice = [3, 5];

  const legal = getMaxLegalMoves(match, 'white');
  assert.ok(legal.length > 0);
  assert.ok(
    legal.every((m) => m.from === WHITE_BAR),
    'All legal moves must enter from WHITE_BAR'
  );
  // White enters on 25 - die => 22 and 20
  assert.ok(legal.some((m) => m.to === 22 && m.die === 3));
  assert.ok(legal.some((m) => m.to === 20 && m.die === 5));
});

test('hitting a blot sends opponent checker to the bar', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.points[10] = 1; // White
  match.points[7] = -1; // Black blot
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [3];

  const legal = getMaxLegalMoves(match, 'white');
  assert.equal(legal.length, 1);
  assert.equal(legal[0].isHit, true);

  const next = applyMove(match, legal[0]);
  assert.equal(next.points[7], 1);
  assert.equal(next.bar.black, 1);
});

test('official rule: must play both dice if possible (cannot pick move that strands second die)', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  // Single white checker on 10. Dice are 3 and 4.
  // Point 7 is blocked by Black (-2). Point 6 is open. Point 3 is open.
  // So 10 -> 7 (die 3) is blocked, 10 -> 6 (die 4) -> 3 (die 3) plays BOTH dice!
  // Add a second white checker on 4 where 4->1 (die 3) is open, while 4->0 is NOT allowed (not all in home).
  // If white played 4->1 with die 3 first, then die 4 from 10->6 is STILL playable, so both work.
  // Better test: Single white checker on 20, Black blocks 14 (-2) and 17 (-2) is open, 12 (-2) blocked.
  // White on 10, White on 4. Dice: [5, 2].
  // Point 8 is open, point 3 is BLOCKED (-2). Point 5 is open, point 2 is BLOCKED (-2).
  // Move A: 10->5 (die 5), then 5->3 blocked, 4->2 blocked => ONLY 1 die played!
  // Move B: 10->8 (die 2), then 8->3 blocked... wait let's make 10->8 (2) -> 3 (5) OPEN!
  match.points[10] = 1;
  match.points[5] = -2; // blocks 10->5 directly
  match.points[8] = 0; // open!
  match.points[3] = 0; // open!
  // Put another white checker on 7 so die 5 can be played 7->2 if 2 is open, but then die 2 has no target if 5 & 8 are blocked:
  match.points.fill(0);
  match.points[10] = 1; // Can play 10->8 (die 2) then 8->3 (die 5) = 2 dice!
  match.points[15] = 1; // Can play 15->10 (die 5), Wait no: 15->10 lets 10->8!
  // Simplest forced-both-dice scenario:
  // Single white checker on 10, dice [3, 4], point 7 is open, point 6 is open, point 3 is open,
  // Now block point 3 only via one path? No, 10-3-4 = 3 and 10-4-3 = 3.
  // Two checkers: White on 10 and White on 8. Dice [5, 2].
  // Block 5 (-2), block 6 (-2), block 1 (-2). Leave 3 open and 8 open.
  // From 10: 10->8 (die 2) -> 3 (die 5) plays BOTH dice!
  // From 8: 8->3 (die 5) leaves checker on 10 which can STILL play 10->8 (die 2).
  // What if we block 8 (-2) and leave 5 open, and put second white checker on 7 with 2 blocked (-2) and 5 open?
  // White on 7 (can play 7->5 with 2, then 5->0 illegal since not all in home).
  // White on 10 (can play 10->5 with 5, or 10->8 blocked).
  // Let's block point 6 (-2) and point 2 (-2), put white on 8 and 9, dice [2, 3]:
  // Wait: put ONE white checker on 9, and ONE white checker on 4. Dice [5, 3].
  // Block 1 (-2) and block 6 (-2).
  // If you play 9->4 (die 5), then neither checker on 4 can play die 3 (4->1 is blocked!). Total = 1 die.
  // If you play 9->6 (blocked). Wait, if 9->6 is open, 9->6 (die 3) -> 1 blocked.
  // Let's make 10->7 (die 3) OPEN, 7->2 (die 5) OPEN, 10->5 (die 5) OPEN, 5->2 (die 3) OPEN -> both work.
  // To force a specific first die so both dice play:
  // Single white checker on 10. Dice [2, 5].
  // Point 8 is OPEN. Point 5 is BLOCKED (-2). Point 3 is OPEN.
  // Only 10->8 (die 2) followed by 8->3 (die 5) works, whereas 10->5 is blocked.
  // Now add a second white checker on 20, with 18 BLOCKED (-2) and 15 OPEN, and 13 BLOCKED (-2).
  // If you play 20->15 (die 5), then 15->13 blocked, AND 10->8 (die 2) is open -> still 2 dice!
  // Block 8 (-2) instead? No, put ONLY ONE checker on 20, and make 18 OPEN, 15 OPEN, 13 OPEN, 15->13 is die 2!
  // Aha: Put white on 7 (not home) and white on 5. Dice [4, 2].
  // Block 3 (-2), block 1 (-2). Leave 5 open, leave 3 blocked... wait:
  // White on 6 (14 checkers already borne off? No, 13 borne off, 1 on 7, 1 on 5).
  // Dice [2, 5].
  // If you play 7->5 (die 2), NOW all checkers are in home (both on 5), so you CAN bear off 5->0 with die 5! (2 dice played!)
  // If you play 7->2 (die 5), checker on 7 is now on 2, and if 3 is blocked (-2) and 5->3 blocked, 2->0 is NOT allowed if 7 wasn't home—wait 2 IS home! Then 2->0 with 2 works!
  // Block 2 (-2) and 3 (-2) and 1 (-2). Leave 5 open!
  // White has 1 checker on 7, 1 checker on 5, 13 borne off. Dice [2, 5].
  // Play 7->5 (die 2) => all in home => bear off 5->0 (die 5)! Total = 2 dice!
  // Play 5->0 (die 5) is ILLEGAL first because 7 is outside home!
  // Play 7->2 (die 5) is blocked!
  // Better: White on 8 (1), White on 6 (1), 13 borne off. Dice [2, 6].
  // Points 1, 2, 3, 4 all blocked by Black (-2).
  // If you move 8->6 (die 2): all checkers are now on 6 (home!), so 6->0 (die 6) bears off! Total = 2 moves!
  // If you move 8->2 (die 6): blocked. What if 2 is OPEN, and 4 is BLOCKED (-2)?
  // Move 8->2 (die 6): now white is on 6 and 2 (both home!), can move 6->4? Blocked! Can bear off 2->0 with die 2!
  // Block 4 (-2) AND put checker on 5 instead of 6, dice [3, 5]:
  // White on 8 (1), White on 5 (1), 13 borne off. Points 3, 2, 1 blocked (-2), point 5 open.
  // Move A: 8->5 (die 3) -> now all in home (two on 5) -> 5->0 (die 5) bears off! Total = 2 dice!
  // Move B: 8->3 (die 5) is blocked. What if 8->3 is OPEN, 3 is open, and 5->2 blocked, 3->0 is die 3 -> still 2!
  // What if white has 1 on 9, 1 on 5, 13 borne off? Dice [4, 5].
  // Move A: 9->5 (die 4) -> all in home -> 5->0 (die 5) -> 2 dice!
  // Move B: 9->4 (die 5) -> all in home, now dice left is [4]: 5->1 (blocked -2), 4->0 (bears off with 4) -> still 2!
  // Here is the classic textbook forced-both-dice position:
  // White has 1 checker on 24, 14 borne off (so cannot bear off).
  // Dice: [6, 1].
  // Black blocks 18 (-2) and 17 (-2). Wait no:
  // Black blocks 23 (-2)? No, leave 23 open, leave 17 open, block 18 (-2), and also put a white checker on 10 with 9 blocked (-2) and 4 OPEN, and 3 BLOCKED (-2).
  // Check:
  // Option 1: Move 10->4 (die 6). Remaining die [1]: 24->23 is OPEN! (2 dice)
  // Wait we want Option 1 to allow 1 die and Option 2 to allow 2 dice!
  // Easy! White has 1 checker on 10, 14 borne off (wait, only 1 checker on board: 10).
  // Wait with 1 checker, 10 - d1 - d2 = 10 - d2 - d1.
  // With 2 checkers: White on 10 and White on 6. Dice [4, 2].
  // Black blocks 8 (-2), 4 (-2), 2 (-2). Leave 6 open!
  // Wait: 10->6 (die 4) leaves 6->4 blocked!
  // Instead: White on 10 and White on 6. Black has 1 checker on 6? No, white is on 6.
  // Wait: Put White on 7 (1) and White on 10 (1), 13 borne off.
  // Dice [4, 5].
  // Block 2 (-2), 3 (-2), 5 (-2), 6 (-2). Wait:
  // If White moves 10->6 (die 4) -> NO, make 6 OPEN, 1 OPEN, 5 OPEN, 2 BLOCKED (-2), 3 BLOCKED (-2).
  // Put ONLY White on 10 (1), 14 checkers on 1 (home).
  // Wait if 14 checkers on 1, can move 1? No, 10 is outside home.
  // Put White on 10 (1) and White on 2 (14). Dice [6, 3].
  // Point 7 is OPEN, point 1 is OPEN, point 4 is BLOCKED (-2).
  // Can 10 play die 6? 10->4 is BLOCKED. Can 10 play die 3? 10->7 is OPEN, then 7->1 (die 6) is OPEN! (2 dice!)
  // Now also put 1 white checker on 12 with 9 BLOCKED (-2) and 6 OPEN and 3 BLOCKED (-2):
  // If you play 12->6 (die 6), remaining die is [3]: 10->7 is STILL open!
  // To make playing 6 strand die 3: put the ONLY checker that can play 3 on the point that ALSO plays 6!
  // White has 1 checker on 12, 14 checkers on 1 (cannot move).
  // Wait: 12->6 (6) -> 3 (3) vs 12->9 (3) -> 3 (6). If 9 is blocked and 6 is open, ONLY 12->6 works.
  // If 12 has 1 checker, 14 on 1, AND 10 has 1 checker? Wait:
  // White on 12 (1), White on 1 (14). Dice [6, 3].
  // Point 6 is OPEN, point 3 is BLOCKED (-2), point 9 is OPEN, point 3 is BLOCKED... no that's same sum.
  // Ah! Use BEARING OFF to break commutativity!
  // White has 1 checker on 7, 14 checkers on 1. Dice [1, 6].
  // Block 1? White owns 1!
  // Option A: Move 7->6 (die 1). Now ALL 15 checkers are in home! Move 6->0 (die 6) bears off! Total = 2 dice!
  // Option B: Move 7->1 (die 6). Now ALL 15 checkers are on point 1! Move 1->0 (die 1) bears off! Still 2 dice.
  // Now change dice to [2, 6] and put 14 checkers on 2, 1 checker on 7!
  // Block 1 (-2).
  // Option A: Move 7->5 (die 2) -> all in home! Highest occupied is 5, so die 6 bears off 5->0! Total = 2 dice!
  // Option B: Move 7->1 (die 6) -> BLOCKED!
  // Now instead put 14 checkers on 3, 1 checker on 7, dice [1, 4], block 2 (-2) and block 1 (-2)!
  // Option A: Move 7->6 (die 1) -> all in home! Can die 4 move 6->2? BLOCKED! Can die 4 bear off 3? NO because 6 is higher! Total = 1 die!
  // Option B: Move 7->3 (die 4) -> all in home (all on 3)! Can die 1 move 3->2? BLOCKED! Total = 1 die!
  // Now make point 2 OPEN and point 1 BLOCKED (-2), and white has 1 on 7, 14 on 2, dice [1, 3]!
  // Option A: 7->6 (die 1) -> all in home -> 6->3 (die 3) is OPEN -> 2 dice!
  // Option B: 7->4 (die 3) -> all in home -> 4->3 (die 1) is OPEN -> 2 dice!
  // Now block point 3 (-2) and leave point 5 OPEN, point 1 OPEN:
  // White on 7 (1), White on 4 (14). Dice [2, 3].
  // Block 3 (-2), block 1 (-2).
  // Option A: 7->5 (die 2) -> all in home (5 and 4) -> 5->2 (die 3) OPEN -> 2 dice!
  // Option B: 7->4 (die 3) -> all in home (all on 4!) -> 4->2 (die 2) OPEN -> 2 dice!
  // Now block 2 (-2), block 1 (-2), leave 3 OPEN!
  // White on 7 (1), White on 6 (1), 13 borne off. Dice [2, 5].
  // Option A: 7->5 (die 2) -> all in home (6 and 5) -> 5->0 (die 5) bears off! Total = 2 dice!
  // Option B: 7->2 (die 5) -> blocked!
  // What about 6->4 (die 2)? Wait: 6->4 (die 2) leaves 7 outside home, and 7->2 (die 5) is blocked, 4->0 illegal because 7 is outside home! So 6->4 ONLY plays 1 die!
  // YES!! That's a crystal-clear, 100% genuine forced-both-dice test!
  match.points.fill(0);
  match.borneOff.white = 13;
  match.points[7] = 1;
  match.points[6] = 1;
  match.points[2] = -2; // blocks 7->2
  match.points[1] = -2; // blocks 6->1
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [2, 5];

  const legal = getMaxLegalMoves(match, 'white');
  // 6->4 (die 2) would strand die 5 because 7->2 is blocked and 7 is still outside home!
  // Only 7->5 (die 2) allows 5->0 (die 5) to be played next!
  assert.equal(legal.length, 1);
  assert.equal(legal[0].from, 7);
  assert.equal(legal[0].to, 5);
  assert.equal(legal[0].die, 2);
});

test('official rule: if only one die can be played, must play the higher die', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.points[10] = 1;
  match.borneOff.white = 14;
  // Dice [2, 5]. 10->8 (die 2) is open, 10->5 (die 5) is open, but 3 is blocked (-2) so both cannot be played!
  match.points[3] = -2;
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [2, 5];

  const legal = getMaxLegalMoves(match, 'white');
  assert.equal(legal.length, 1);
  assert.equal(legal[0].die, 5);
  assert.equal(legal[0].to, 5);
});

test('bearing off allows exact die and overshoot from highest occupied home point', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.borneOff.white = 13;
  match.points[4] = 1;
  match.points[2] = 1;
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [6, 2];

  assert.equal(allCheckersInHome(match.points, match.bar, 'white'), true);
  const legal = getMaxLegalMoves(match, 'white');
  // 6 must bear off from highest point (4 -> 0), NOT from 2!
  assert.ok(legal.some((m) => m.from === 4 && m.to === WHITE_OFF && m.die === 6));
  assert.ok(!legal.some((m) => m.from === 2 && m.to === WHITE_OFF && m.die === 6));
  // 2 can bear off from 2 -> 0
  assert.ok(legal.some((m) => m.from === 2 && m.to === WHITE_OFF && m.die === 2));
});

test('gammon (مارس) and backgammon (سیاه مارس) detection and doubling cube scoring', () => {
  const match = createInitialMatch(5);
  match.points.fill(0);
  match.borneOff.white = 15;
  match.borneOff.black = 0;
  match.points[15] = -15;
  assert.equal(evaluateWinType(match, 'white'), 'gammon');

  match.points[15] = -14;
  match.points[3] = -1; // Black checker inside White's home board (1..6)
  assert.equal(evaluateWinType(match, 'white'), 'backgammon');

  // Doubling cube accept & drop
  let m2 = createInitialMatch(5);
  m2.phase = 'rolling';
  m2.turn = 'white';
  m2 = offerDouble(m2, 'white');
  assert.equal(m2.phase, 'doubling_offer');

  const accepted = respondToDouble(m2, true);
  assert.equal(accepted.cubeValue, 2);
  assert.equal(accepted.cubeOwner, 'black');
  assert.equal(accepted.phase, 'rolling');

  const dropped = respondToDouble(m2, false);
  assert.equal(dropped.phase, 'round_over');
  assert.equal(dropped.scores.white, 1);
  assert.equal(dropped.lastRoundResult?.byDrop, true);
});

test('swapDiceOrder swaps non-double dice cleanly and bot chooses legal turn', () => {
  let match = createInitialMatch(3);
  match = applyOpeningRoll(match, 3, 6); // black starts with [3, 6]
  assert.equal(match.turn, 'black');
  const swapped = swapDiceOrder(match);
  assert.deepEqual(swapped.dice, [6, 3]);

  const botMoves = chooseBotTurn(match, 'hard');
  assert.equal(botMoves.length, 2);
  let cur = match;
  for (const mv of botMoves) {
    cur = applyMove(cur, mv);
  }
  assert.equal(canConfirmTurn(cur), true);
  const next = confirmTurn(cur);
  assert.equal(next.turn, 'white');
  assert.equal(next.phase, 'rolling');
});

test('black bar entry and bear off indices work symmetrically', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.bar.black = 1;
  match.borneOff.black = 14;
  match.phase = 'moving';
  match.turn = 'black';
  match.remainingDice = [4];

  const barMoves = getMaxLegalMoves(match, 'black');
  assert.equal(barMoves.length, 1);
  assert.equal(barMoves[0].from, BLACK_BAR);
  assert.equal(barMoves[0].to, 4);

  // Black bear off from 22 with die 5 (overshoot since highest home for black is 22)
  const bearMatch = createInitialMatch(3);
  bearMatch.points.fill(0);
  bearMatch.borneOff.black = 14;
  bearMatch.points[22] = -1;
  bearMatch.phase = 'moving';
  bearMatch.turn = 'black';
  bearMatch.remainingDice = [5];

  const bearMoves = getMaxLegalMoves(bearMatch, 'black');
  assert.equal(bearMoves.length, 1);
  assert.equal(bearMoves[0].from, 22);
  assert.equal(bearMoves[0].to, BLACK_OFF);
});

test('getCombinedTargetsFrom finds single and multi-die chained moves for 1-tap mobile play', async () => {
  const { getCombinedTargetsFrom } = await import('./backgammon');
  let match = createInitialMatch(3);
  match = applyOpeningRoll(match, 5, 2); // White starts with [5, 2]
  // From point 13: 13->11 (die 2), 13->8 (die 5), AND combined 13->6 (2+5=7)!
  const targets = getCombinedTargetsFrom(match, 13);
  assert.ok(targets.has(11));
  assert.ok(targets.has(8));
  assert.ok(targets.has(6));
  assert.equal(targets.get(6)?.steps.length, 2);
  assert.equal(targets.get(6)?.totalPips, 7);
});

test('strict single-roll-per-turn guard prevents rolling dice multiple times', () => {
  let match = createInitialMatch(3);
  match = { ...match, phase: 'rolling', turn: 'white' };
  const rolledOnce = applyRollDice(match, 4, 2);
  assert.equal(rolledOnce.phase, 'moving');
  assert.deepEqual(rolledOnce.dice, [4, 2]);
  assert.equal(rolledOnce.rolledTurnId, rolledOnce.turnId);

  // Attempting to roll again in same turn must be a complete no-op
  const rolledAgain = applyRollDice(rolledOnce, 6, 6);
  assert.equal(rolledAgain, rolledOnce);
  assert.deepEqual(rolledAgain.dice, [4, 2]);
});

test('Crawford rule locks doubling cube for one game at targetScore - 1 and resignRound awards cubeValue', async () => {
  const { createNextRound, canOfferDouble, resignRound } = await import('./backgammon');
  let match = createInitialMatch(3);
  match = { ...match, phase: 'rolling', turn: 'white', scores: { white: 2, black: 0 } };
  const crawfordRound = createNextRound(match);
  assert.equal(crawfordRound.isCrawfordGame, true);
  assert.equal(crawfordRound.crawfordUsed, true);
  const readyCrawford = { ...crawfordRound, phase: 'rolling' as const, turn: 'white' as const };
  assert.equal(canOfferDouble(readyCrawford, 'white'), false);

  // Post-Crawford round unlocks doubling cube again
  const postCrawford = createNextRound({ ...readyCrawford, scores: { white: 2, black: 1 } });
  assert.equal(postCrawford.isCrawfordGame, false);
  const readyPost = { ...postCrawford, phase: 'rolling' as const, turn: 'black' as const };
  assert.equal(canOfferDouble(readyPost, 'black'), true);

  // Resign round awards cubeValue to opponent
  const resigned = resignRound(readyPost, 'black');
  assert.equal(resigned.phase, 'match_over');
  assert.equal(resigned.scores.white, 3);
  assert.equal(resigned.lastRoundResult?.byResign, true);
});
```

---

### `src/game/bot.ts`
```ts
import {
  applyMove,
  countAtPoint,
  getMaxLegalMoves,
  getPipCount,
  opponentOf,
} from './backgammon';
import type { BotDifficulty, MatchState, MoveStep, PlayerColor } from './types';

interface TurnCandidate {
  moves: MoveStep[];
  finalState: MatchState;
  score: number;
}

function stateKey(state: MatchState): string {
  return `${state.points.join(',')}|${state.bar.white},${state.bar.black}|${state.borneOff.white},${state.borneOff.black}`;
}

/**
 * Heuristic evaluation of a board position from `player`'s perspective.
 * Higher is better for `player`.
 */
export function evaluatePosition(
  state: MatchState,
  player: PlayerColor
): number {
  const opp = opponentOf(player);

  if (state.borneOff[player] === 15) return 100_000;
  if (state.borneOff[opp] === 15) return -100_000;

  let score = 0;

  // 1. Pip race advantage
  const myPips = getPipCount(state, player);
  const oppPips = getPipCount(state, opp);
  score += (oppPips - myPips) * 1.15;

  // 2. Borne off bonus
  score += state.borneOff[player] * 18;

  // 3. Opponent checkers on bar (huge advantage, especially with home points made)
  let myHomeMade = 0;
  for (let i = 0; i < 6; i++) {
    const p = player === 'white' ? i + 1 : 24 - i;
    if (countAtPoint(state.points, p, player) >= 2) {
      myHomeMade++;
    }
  }
  score += state.bar[opp] * (28 + myHomeMade * 8);
  score -= state.bar[player] * 36;

  // 4. Made points, golden points, prime chains, and blot vulnerability
  let consecutiveMade = 0;
  let maxPrime = 0;

  // Determine furthest opponent checker to see if we're in pure race (no contact)
  let contactExists = state.bar[player] > 0 || state.bar[opp] > 0;
  if (!contactExists) {
    let myBack = player === 'white' ? 1 : 24;
    let oppFront = player === 'white' ? 24 : 1;
    for (let p = 1; p <= 24; p++) {
      if (countAtPoint(state.points, p, player) > 0) {
        if (player === 'white' && p > myBack) myBack = p;
        if (player === 'black' && p < myBack) myBack = p;
      }
      if (countAtPoint(state.points, p, opp) > 0) {
        if (player === 'white' && p < oppFront) oppFront = p;
        if (player === 'black' && p > oppFront) oppFront = p;
      }
    }
    contactExists = player === 'white' ? myBack > oppFront : myBack < oppFront;
  }

  for (let p = 1; p <= 24; p++) {
    const count = countAtPoint(state.points, p, player);
    const distFromHome = player === 'white' ? p : 25 - p; // 1..6 = home, 7 = bar, 19..24 = opp home

    if (count >= 2) {
      consecutiveMade++;
      if (consecutiveMade > maxPrime) maxPrime = consecutiveMade;

      // Strategic point values
      if (distFromHome === 5) score += 20; // Golden 5-point
      else if (distFromHome === 7) score += 16; // Bar point
      else if (distFromHome === 4) score += 15;
      else if (distFromHome === 3 || distFromHome === 6) score += 12;
      else if (distFromHome === 2 || distFromHome === 8) score += 9;
      else if (distFromHome >= 19 && distFromHome <= 22) score += 14; // Strong defensive anchor
      else score += 5;

      // Slight penalty for over-stacking > 5 checkers on one point during contact
      if (contactExists && count > 5) {
        score -= (count - 5) * 3.5;
      }
    } else {
      consecutiveMade = 0;
      if (count === 1 && contactExists) {
        // Compute direct shot danger (1..6 pips ahead)
        let directThreats = 0;
        for (let d = 1; d <= 6; d++) {
          const attackerPoint = player === 'white' ? p - d : p + d;
          if (
            attackerPoint >= 1 &&
            attackerPoint <= 24 &&
            countAtPoint(state.points, attackerPoint, opp) > 0
          ) {
            directThreats++;
          }
        }
        if (state.bar[opp] > 0 && distFromHome >= 19) {
          directThreats += 2;
        }
        const exposureWeight = distFromHome <= 6 ? 1.3 : distFromHome <= 12 ? 1.15 : 0.85;
        score -= (10 + directThreats * 13) * exposureWeight;
      }
    }
  }

  if (contactExists && maxPrime >= 3) {
    score += maxPrime * maxPrime * 3.5;
  }

  return score;
}

/**
 * Generates all distinct legal full-turn move sequences for the current player.
 */
export function generateAllLegalTurnSequences(
  state: MatchState,
  maxSequences = 180
): TurnCandidate[] {
  const player = state.turn;
  const results: TurnCandidate[] = [];
  const visitedTerminal = new Set<string>();
  const visitedIntermediate = new Set<string>();

  function dfs(current: MatchState, path: MoveStep[]): void {
    if (results.length >= maxSequences) return;

    if (current.phase === 'round_over' || current.phase === 'match_over') {
      const key = stateKey(current);
      if (!visitedTerminal.has(key)) {
        visitedTerminal.add(key);
        results.push({
          moves: path,
          finalState: current,
          score: evaluatePosition(current, player),
        });
      }
      return;
    }

    const legal = getMaxLegalMoves(current, player);
    if (legal.length === 0) {
      const key = stateKey(current);
      if (!visitedTerminal.has(key)) {
        visitedTerminal.add(key);
        results.push({
          moves: path,
          finalState: current,
          score: evaluatePosition(current, player),
        });
      }
      return;
    }

    for (const move of legal) {
      const next = applyMove(current, move);
      const midKey = `${stateKey(next)}|${next.remainingDice.join(',')}`;
      if (visitedIntermediate.has(midKey)) continue;
      visitedIntermediate.add(midKey);
      dfs(next, [...path, move]);
      if (results.length >= maxSequences) return;
    }
  }

  dfs(state, []);
  return results;
}

export function chooseBotTurn(
  state: MatchState,
  difficulty: BotDifficulty = 'medium'
): MoveStep[] {
  const candidates = generateAllLegalTurnSequences(state);
  if (candidates.length === 0) return [];

  candidates.sort((a, b) => b.score - a.score);

  if (difficulty === 'hard') {
    return candidates[0].moves;
  }

  if (difficulty === 'medium') {
    const poolSize = Math.min(2, candidates.length);
    const pick = Math.random() < 0.78 ? 0 : Math.floor(Math.random() * poolSize);
    return candidates[pick].moves;
  }

  // Easy: pick randomly from top 60%
  const poolSize = Math.max(1, Math.ceil(candidates.length * 0.6));
  const pick = Math.floor(Math.random() * poolSize);
  return candidates[pick].moves;
}

export function shouldBotAcceptDouble(
  state: MatchState,
  botPlayer: PlayerColor
): boolean {
  const evalScore = evaluatePosition(state, botPlayer);
  // Accept unless overwhelmingly behind
  return evalScore > -55;
}
```

---

### `src/game/pbrMaterials.ts`
```ts
import * as THREE from 'three';

/**
 * Generates real matched Bump (height) and Micro-Pore Roughness PBR maps
 * directly from a loaded photographic wood or carved-checker texture.
 * Dark wood pores become recessed & matte; raised varnished fibers catch raking light!
 */
export function derivePbrMapsFromImage(
  img: HTMLImageElement,
  opts: {
    size?: number;
    repeatX?: number;
    repeatY?: number;
    cropScale?: number;
    minRough?: number;
    maxRough?: number;
    invertHeight?: boolean;
  } = {}
): { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = opts.size ?? 384;
  const minRough = opts.minRough ?? 0.24;
  const maxRough = opts.maxRough ?? 0.78;

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = size;
  srcCanvas.height = size;
  const sCtx = srcCanvas.getContext('2d', { willReadFrequently: true })!;
  sCtx.drawImage(img, 0, 0, size, size);
  const srcData = sCtx.getImageData(0, 0, size, size).data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let i = 0; i < srcData.length; i += 4) {
    // Perceptual luminance
    const lum =
      (srcData[i] * 0.299 + srcData[i + 1] * 0.587 + srcData[i + 2] * 0.114) /
      255;

    // Stretch micro-contrast so wood pores & carved petals pop cleanly
    const contrast = Math.max(0, Math.min(1, (lum - 0.18) * 1.48));
    const hVal = opts.invertHeight ? 1 - contrast : contrast;
    const bByte = Math.round(hVal * 255);

    bImg.data[i] = bByte;
    bImg.data[i + 1] = bByte;
    bImg.data[i + 2] = bByte;
    bImg.data[i + 3] = 255;

    // Darker pores are rougher; smooth bright wood fibers have satin French-polish sheen
    const rNorm = maxRough - contrast * (maxRough - minRough);
    const rByte = Math.round(Math.max(0.05, Math.min(0.98, rNorm)) * 255);

    rImg.data[i] = rByte;
    rImg.data[i + 1] = rByte;
    rImg.data[i + 2] = rByte;
    rImg.data[i + 3] = 255;
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const configure = (c: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.NoColorSpace;
    if (opts.cropScale) {
      tex.center.set(0.5, 0.5);
      tex.repeat.set(opts.cropScale, opts.cropScale);
    } else if (opts.repeatX !== undefined || opts.repeatY !== undefined) {
      const rx = opts.repeatX ?? 1;
      const ry = opts.repeatY ?? 1;
      if (rx < 1 || ry < 1) {
        tex.center.set(0.5, 0.5);
      } else {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
      }
      tex.repeat.set(rx, ry);
    }
    tex.needsUpdate = true;
    return tex;
  };

  return {
    bumpMap: configure(bumpCanvas),
    roughnessMap: configure(roughCanvas),
  };
}

/**
 * Soft exponential ambient occlusion strip texture used along recessed inner cabinet walls
 * and along both sides of the central bar so the interior visibly drops into real 3D shadow.
 */
export function createWallAoStripTexture(
  peakOpacity = 0.64
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, `rgba(6, 3, 1, ${peakOpacity})`);
  grad.addColorStop(0.28, `rgba(10, 5, 2, ${peakOpacity * 0.48})`);
  grad.addColorStop(0.65, `rgba(14, 7, 3, ${peakOpacity * 0.14})`);
  grad.addColorStop(1, 'rgba(14, 7, 3, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural hammered antique Persian bronze micro-bump texture for hinges & corner wraps.
 */
export function createHammeredBronzeBumpTexture(): THREE.CanvasTexture {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle brushed horizontal grain + tiny hand-hammered dimples
  for (let y = 0; y < size; y++) {
    const v = 118 + Math.round(Math.sin(y * 0.8) * 8 + (Math.random() - 0.5) * 14);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 65; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 6 + Math.random() * 11;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
    g.addColorStop(0, 'rgba(70,70,70,0.38)');
    g.addColorStop(0.75, 'rgba(165,165,165,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft feathered rounded-rectangle ambient occlusion shadow texture for grounding
 * the heavy walnut cabinet cleanly onto the handmade Persian carpet (zero hard edges).
 */
export function createSoftRoundedShadowTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.shadowColor = 'rgba(4, 2, 1, 0.92)';
  ctx.shadowBlur = 46;
  ctx.fillStyle = 'rgba(4, 2, 1, 0.86)';
  ctx.beginPath();
  ctx.roundRect(62, 54, w - 124, h - 108, 28);
  ctx.fill();
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const DIE_PIPS_UV: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [
    [0.23, 0.23],
    [0.77, 0.77],
  ],
  3: [
    [0.22, 0.22],
    [0.5, 0.5],
    [0.78, 0.78],
  ],
  4: [
    [0.23, 0.23],
    [0.77, 0.23],
    [0.23, 0.77],
    [0.77, 0.77],
  ],
  5: [
    [0.22, 0.22],
    [0.78, 0.22],
    [0.5, 0.5],
    [0.22, 0.78],
    [0.78, 0.78],
  ],
  6: [
    [0.23, 0.2],
    [0.77, 0.2],
    [0.23, 0.5],
    [0.77, 0.5],
    [0.23, 0.8],
    [0.77, 0.8],
  ],
};

export interface LuxuryDieFaceSet {
  faceMaterials: Record<number, THREE.MeshPhysicalMaterial>;
  usedFaceMaterials: Record<number, THREE.MeshPhysicalMaterial>;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  usedBodyMaterial: THREE.MeshPhysicalMaterial;
  textures: THREE.Texture[];
}

/**
 * Generates museum-grade luxury Persian aged ivory/camel-bone die face PBR sets:
 * - Warm organic marbled bone/ivory albedo (never flat white plastic!)
 * - Analytically computed Concave Spherical Bowl NormalMap for every drilled pip!
 *   (So studio light curves INTO every pip well and highlights the far concave lip!)
 * - Glossy lacquered enamel inside the pip wells (crimson-garnet + fine gold leaf ring on 1,
 *   deep ebony lacquer on 2-6) and silky French-polished bone across the face.
 */
export function createLuxuryDiePbrSet(
  maxAniso: number
): LuxuryDieFaceSet {
  const textures: THREE.Texture[] = [];

  // Shared organic warm ivory bone texture for the rounded cube body
  const bodySize = 256;
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = bodySize;
  bodyCanvas.height = bodySize;
  const bCtx = bodyCanvas.getContext('2d')!;
  const bodyGrad = bCtx.createRadialGradient(
    bodySize * 0.45,
    bodySize * 0.4,
    18,
    bodySize * 0.5,
    bodySize * 0.5,
    bodySize * 0.72
  );
  bodyGrad.addColorStop(0, '#F5E4C3');
  bodyGrad.addColorStop(0.62, '#E6CE9E');
  bodyGrad.addColorStop(1, '#D3B279');
  bCtx.fillStyle = bodyGrad;
  bCtx.fillRect(0, 0, bodySize, bodySize);

  // Subtle organic antique bone/catalin pearl grain
  for (let i = 0; i < 48; i++) {
    bCtx.strokeStyle =
      i % 2 === 0
        ? 'rgba(186, 148, 92, 0.16)'
        : 'rgba(255, 246, 224, 0.20)';
    bCtx.lineWidth = 1.5 + Math.random() * 4.2;
    bCtx.beginPath();
    const y0 = Math.random() * bodySize;
    bCtx.moveTo(0, y0);
    bCtx.bezierCurveTo(
      bodySize * 0.33,
      y0 + (Math.random() - 0.5) * 32,
      bodySize * 0.66,
      y0 + (Math.random() - 0.5) * 32,
      bodySize,
      y0 + (Math.random() - 0.5) * 20
    );
    bCtx.stroke();
  }
  const bodyTex = new THREE.CanvasTexture(bodyCanvas);
  bodyTex.colorSpace = THREE.SRGBColorSpace;
  bodyTex.anisotropy = maxAniso;
  textures.push(bodyTex);

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    map: bodyTex,
    color: 0xe6d0a6,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    sheen: 0.26,
    sheenColor: new THREE.Color(0xffe6b3),
  });

  const usedBodyMaterial = new THREE.MeshPhysicalMaterial({
    map: bodyTex,
    color: 0x8a775d,
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
  });

  const faceMaterials: Record<number, THREE.MeshPhysicalMaterial> = {};
  const usedFaceMaterials: Record<number, THREE.MeshPhysicalMaterial> = {};

  const size = 320;
  for (let faceVal = 1; faceVal <= 6; faceVal++) {
    const pips = DIE_PIPS_UV[faceVal];
    const isOne = faceVal === 1;
    const pipRadiusUv = isOne ? 0.165 : 0.114;

    // 1. Albedo Canvas (warm antique camel-bone + bold concave lacquered pip bowls + seamless feathered perimeter)
    const albedoCanvas = document.createElement('canvas');
    albedoCanvas.width = size;
    albedoCanvas.height = size;
    const aCtx = albedoCanvas.getContext('2d')!;
    aCtx.drawImage(bodyCanvas, 0, 0, size, size);

    for (const [pu, pv] of pips) {
      const cx = pu * size;
      const cy = pv * size;
      const r = pipRadiusUv * size;

      // Subtle ivory rim bevel halo around drilled hole + crisp micro-highlight on lower-right inner lip
      const outerRim = aCtx.createRadialGradient(
        cx,
        cy,
        r * 0.9,
        cx,
        cy,
        r * 1.26
      );
      outerRim.addColorStop(0, 'rgba(92, 60, 26, 0.48)');
      outerRim.addColorStop(0.5, 'rgba(255, 246, 224, 0.36)');
      outerRim.addColorStop(1, 'rgba(255, 246, 224, 0)');
      aCtx.fillStyle = outerRim;
      aCtx.beginPath();
      aCtx.arc(cx, cy, r * 1.26, 0, Math.PI * 2);
      aCtx.fill();

      if (isOne) {
        // Fine Persian gold-leaf collar around the signature 1-pip
        aCtx.strokeStyle = '#C9963B';
        aCtx.lineWidth = 3.8;
        aCtx.beginPath();
        aCtx.arc(cx, cy, r * 1.06, 0, Math.PI * 2);
        aCtx.stroke();
      }

      // Concave painted enamel interior (shifted gradient simulates real recessed shadow + specular lower lip)
      const bowlGrad = aCtx.createRadialGradient(
        cx + r * 0.28,
        cy + r * 0.3,
        r * 0.1,
        cx,
        cy,
        r
      );
      if (isOne) {
        // Deep Persian garnet-crimson lacquer
        bowlGrad.addColorStop(0, '#C81E1E');
        bowlGrad.addColorStop(0.52, '#881111');
        bowlGrad.addColorStop(0.86, '#480707');
        bowlGrad.addColorStop(1, '#260303');
      } else {
        // Deep hand-painted obsidian-walnut ink with soft inner rim catchlight
        bowlGrad.addColorStop(0, '#36271F');
        bowlGrad.addColorStop(0.5, '#19110C');
        bowlGrad.addColorStop(0.85, '#090604');
        bowlGrad.addColorStop(1, '#040202');
      }
      aCtx.fillStyle = bowlGrad;
      aCtx.beginPath();
      aCtx.arc(cx, cy, r, 0, Math.PI * 2);
      aCtx.fill();

      // Tiny crisp specular catchlight crescent inside the bottom-right concave enamel bowl
      aCtx.strokeStyle = isOne
        ? 'rgba(255, 196, 178, 0.34)'
        : 'rgba(255, 238, 210, 0.22)';
      aCtx.lineWidth = 2.2;
      aCtx.beginPath();
      aCtx.arc(cx, cy, r * 0.72, Math.PI * 0.12, Math.PI * 0.56);
      aCtx.stroke();
    }

    // Smoothly feather the outer 5.5% margin to alpha=0 so the face plate melts invisibly into the curved bone cube!
    const aImg = aCtx.getImageData(0, 0, size, size);
    const fadeMargin = size * 0.055;
    for (let y = 0; y < size; y++) {
      const dyEdge = Math.min(y, size - 1 - y);
      const ay = dyEdge < fadeMargin ? dyEdge / fadeMargin : 1;
      for (let x = 0; x < size; x++) {
        const dxEdge = Math.min(x, size - 1 - x);
        const ax = dxEdge < fadeMargin ? dxEdge / fadeMargin : 1;
        const t = ax * ay;
        const smooth = t * t * (3 - 2 * t);
        aImg.data[(y * size + x) * 4 + 3] = Math.round(smooth * 255);
      }
    }
    aCtx.putImageData(aImg, 0, 0);

    // 2. Analytical Concave Hemispherical NormalMap + RoughnessMap
    const normCanvas = document.createElement('canvas');
    normCanvas.width = size;
    normCanvas.height = size;
    const nCtx = normCanvas.getContext('2d')!;
    const nImg = nCtx.createImageData(size, size);

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;
    const rImg = rCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      const v = (y + 0.5) / size;
      for (let x = 0; x < size; x++) {
        const u = (x + 0.5) / size;
        let nx = 0;
        let ny = 0;
        let nz = 1;
        let roughVal = 0.16;

        for (const [pu, pv] of pips) {
          const dx = (u - pu) / pipRadiusUv;
          const dy = (v - pv) / pipRadiusUv;
          const d2 = dx * dx + dy * dy;

          if (d2 < 1.0) {
            // Concave spherical bowl: normal points INWARD toward center of dimple!
            const depthFactor = 0.82;
            nx = -dx * depthFactor;
            ny = dy * depthFactor; // flip Y for WebGL tangent-space normal convention
            nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny));
            roughVal = 0.08; // ultra-glossy painted enamel inside bowl
            break;
          } else if (d2 < 1.32) {
            // Soft micro-chamfer lip around hole edge (catches razor-sharp specular ring!)
            const d = Math.sqrt(d2);
            const t = (d - 1.0) / 0.15;
            const lip = Math.sin(Math.min(1, t) * Math.PI) * 0.28;
            nx = (dx / d) * lip;
            ny = -(dy / d) * lip;
            nz = Math.sqrt(Math.max(0.2, 1 - nx * nx - ny * ny));
            roughVal = 0.13;
            break;
          }
        }

        const idx = (y * size + x) * 4;
        nImg.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        nImg.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nImg.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nImg.data[idx + 3] = 255;

        const rByte = Math.round(roughVal * 255);
        rImg.data[idx] = rByte;
        rImg.data[idx + 1] = rByte;
        rImg.data[idx + 2] = rByte;
        rImg.data[idx + 3] = 255;
      }
    }
    nCtx.putImageData(nImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    const albedoTex = new THREE.CanvasTexture(albedoCanvas);
    albedoTex.colorSpace = THREE.SRGBColorSpace;
    albedoTex.anisotropy = maxAniso;

    const normalTex = new THREE.CanvasTexture(normCanvas);
    normalTex.colorSpace = THREE.NoColorSpace;
    normalTex.anisotropy = maxAniso;

    const roughTex = new THREE.CanvasTexture(roughCanvas);
    roughTex.colorSpace = THREE.NoColorSpace;
    roughTex.anisotropy = maxAniso;

    textures.push(albedoTex, normalTex, roughTex);

    faceMaterials[faceVal] = new THREE.MeshPhysicalMaterial({
      map: albedoTex,
      color: 0xe6d0a6,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.65, 1.65),
      roughnessMap: roughTex,
      roughness: 1.0,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    usedFaceMaterials[faceVal] = new THREE.MeshPhysicalMaterial({
      map: albedoTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.0, 1.0),
      color: 0x8a775d,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.14,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
  }

  return {
    faceMaterials,
    usedFaceMaterials,
    bodyMaterial,
    usedBodyMaterial,
    textures,
  };
}
```

---

### `src/game/sound.ts`
```ts
/**
 * True Physical-Impulse & Room-Convolved Hardwood Acoustic Engine for Takhteh Nard.
 * ZERO sine-wave beeps on wood/dice/checkers!
 * Models real walnut backgammon box acoustics using:
 * 1. A real 130ms ConvolverNode wooden-parlor early-reflection impulse response
 * 2. Ultra-short (1.5ms–5ms) filtered broadband transients shaped through parallel
 *    damped wooden-plate & bone/ivory modal biquad filters
 * 3. Realistic exponentially accelerating double-die bounce chatter ("taka-tak-tik-tik-trrr")
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private roomConvolver: ConvolverNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private gestureUnlocked = false;
  public muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.gestureUnlocked = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.gestureUnlocked && !navigator.userActivation?.hasBeenActive) {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.noiseBuffer && this.ctx) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.35);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      // Slight pink-weighted crisp white noise for natural material friction & clicks
      let b0 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.65 * b0 + 0.35 * w;
        data[i] = w * 0.72 + b0 * 0.28;
      }
      this.noiseBuffer = buf;
    }

    if (!this.dryBus && this.ctx) {
      const sr = this.ctx.sampleRate;
      const master = this.ctx.createDynamicsCompressor();
      master.threshold.value = -10;
      master.knee.value = 12;
      master.ratio.value = 4;
      master.attack.value = 0.002;
      master.release.value = 0.08;
      master.connect(this.ctx.destination);

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.92;
      this.dryBus.connect(master);

      // Build a real 135ms intimate wooden-table & room impulse response
      const irLen = Math.floor(sr * 0.135);
      const irBuf = this.ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const chData = irBuf.getChannelData(ch);
        // Sharp early reflections off walnut box walls & tabletop
        const taps = [
          { ms: 2.2 + ch * 0.4, amp: 0.42 },
          { ms: 5.8 + ch * 0.7, amp: 0.28 },
          { ms: 11.5 - ch * 0.5, amp: 0.19 },
          { ms: 19.2 + ch * 0.8, amp: 0.12 },
          { ms: 29.0, amp: 0.08 },
        ];
        for (const tap of taps) {
          const idx = Math.min(irLen - 1, Math.floor((tap.ms / 1000) * sr));
          chData[idx] += tap.amp * (ch === 0 ? 1 : -0.92);
        }
        // Warm low-damped parlor tail
        let lp = 0;
        for (let i = 0; i < irLen; i++) {
          const t = i / irLen;
          const env = Math.pow(1 - t, 3.4) * 0.16;
          lp = lp * 0.72 + (Math.random() * 2 - 1) * 0.28;
          chData[i] += lp * env;
        }
      }

      this.roomConvolver = this.ctx.createConvolver();
      this.roomConvolver.buffer = irBuf;

      this.wetBus = this.ctx.createGain();
      this.wetBus.gain.value = 0.42;
      this.roomConvolver.connect(this.wetBus);
      this.wetBus.connect(master);
    }

    return this.ctx;
  }

  private routeToRoom(node: AudioNode): void {
    if (this.dryBus) node.connect(this.dryBus);
    if (this.roomConvolver) node.connect(this.roomConvolver);
  }

  /**
   * Fires a physically modeled broadband micro-impulse shaped by a resonant
   * biquad body mode — sounds like genuine wood/bone collision, NOT a synth tone.
   */
  private fireImpulseMode(
    ctx: AudioContext,
    at: number,
    freq: number,
    q: number,
    impulseDur: number,
    tailDur: number,
    gainPeak: number
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    // Random offset into noise buffer so no two clacks ever sound identical!
    const maxOffset = Math.max(0.01, this.noiseBuffer.duration - tailDur - 0.02);
    const offset = Math.random() * maxOffset;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, at);
    filter.Q.setValueAtTime(q, at);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(gainPeak, at + Math.max(0.0007, impulseDur * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, at + tailDur);

    src.connect(filter);
    filter.connect(env);
    this.routeToRoom(env);

    src.start(at, offset, tailDur + 0.015);
  }

  /**
   * Single realistic hard ivory/resin die impact on a hollow Iranian walnut board.
   * Layered from 4 purely physical transient bands (ZERO sine oscillators!):
   * - Hollow walnut box body thump (230–320 Hz)
   * - Thin plywood/veneer floor slap (780–1150 Hz)
   * - Hard wood surface crack (2100–2800 Hz)
   * - Dense ivory/bone micro-click (4300–6200 Hz, 3ms!)
   */
  private triggerSingleDieClack(
    ctx: AudioContext,
    at: number,
    intensity: number,
    isWall = false
  ): void {
    const v = Math.max(0.08, Math.min(1.0, intensity));
    const jitter = 0.91 + Math.random() * 0.18;

    // 1. Hollow walnut floor/wall cavity thump (lower & thicker on wall)
    const boxFreq = (isWall ? 205 : 275) * jitter;
    this.fireImpulseMode(
      ctx,
      at,
      boxFreq,
      isWall ? 4.2 : 5.5,
      0.004,
      0.036,
      0.42 * v
    );

    // 2. Hardwood floor plate resonance
    this.fireImpulseMode(
      ctx,
      at,
      (isWall ? 680 : 940) * jitter,
      5.2,
      0.003,
      0.024,
      0.34 * v
    );

    // 3. Sharp hardwood impact crack
    this.fireImpulseMode(
      ctx,
      at,
      2350 * jitter,
      3.8,
      0.002,
      0.013,
      0.28 * v
    );

    // 4. Hard ivory/camel-bone contact click (bright, ultra-short 4–6ms!)
    this.fireImpulseMode(
      ctx,
      at,
      4950 * (0.94 + Math.random() * 0.14),
      2.6,
      0.0012,
      0.007,
      0.22 * v
    );
  }

  /**
   * Die-to-die midair / sliding bone click (high, crisp, dry ivory-on-ivory clink).
   */
  private triggerBoneClink(ctx: AudioContext, at: number, intensity: number): void {
    const jitter = 0.93 + Math.random() * 0.15;
    this.fireImpulseMode(ctx, at, 3350 * jitter, 6.5, 0.0012, 0.009, 0.24 * intensity);
    this.fireImpulseMode(ctx, at, 5900 * jitter, 4.5, 0.001, 0.006, 0.2 * intensity);
  }

  /**
   * Called directly by the 3D physics engine when a die hits the wooden floor or rail.
   */
  public playDiceBounce(intensity = 0.75, isWall = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.triggerSingleDieClack(ctx, now, intensity, isWall);
    // Add natural micro edge-to-face double tap on heavier drops
    if (intensity > 0.35 && !isWall) {
      const dtMicro = 0.019 + Math.random() * 0.016;
      this.triggerSingleDieClack(ctx, now + dtMicro, intensity * 0.45, false);
    }
  }

  /**
   * Authentic full in-person double-die toss across a hollow Persian walnut backgammon box:
   * soft hand/cup rattle -> midair bone clink -> realistic accelerating bounce chatter
   * ("tak-taka-tik-tik-trr") for BOTH dice slightly staggered!
   */
  public playDiceRoll(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime;

    // 1. Brief palm/leather cup shake & bone clink before release
    this.triggerBoneClink(ctx, t0 + 0.006, 0.48);
    this.triggerBoneClink(ctx, t0 + 0.052, 0.62);

    // 2. Soft air-and-palm release brush
    this.fireImpulseMode(ctx, t0 + 0.075, 780, 1.1, 0.012, 0.042, 0.09);

    // 3. Die 1 & Die 2 realistic exponentially accelerating bounce chatter on walnut floor
    const die1Start = t0 + 0.115;
    const die2Start = t0 + 0.152 + Math.random() * 0.025;

    const scheduleDieChatter = (start: number, baseEnergy: number, hitRailFirst: boolean) => {
      let cur = start;
      let dt = 0.118 + Math.random() * 0.024;
      let energy = baseEnergy;

      if (hitRailFirst) {
        this.triggerSingleDieClack(ctx, cur, energy * 0.85, true);
        cur += 0.068 + Math.random() * 0.015;
        energy *= 0.86;
      }

      // 5–6 diminishing, accelerating hops as die loses vertical energy & chatters flat
      const hops = 5;
      for (let h = 0; h < hops; h++) {
        this.triggerSingleDieClack(ctx, cur, energy, false);
        // Tiny secondary corner-roll click on the first two bounces
        if (h < 2) {
          this.triggerSingleDieClack(
            ctx,
            cur + 0.018 + Math.random() * 0.012,
            energy * 0.46,
            false
          );
        }
        cur += dt;
        dt *= 0.58 + Math.random() * 0.08;
        energy *= 0.62;
      }
      // Final soft flat-face settle tap
      this.triggerSingleDieClack(ctx, cur, 0.14, false);
    };

    scheduleDieChatter(die1Start, 0.92, Math.random() < 0.45);
    scheduleDieChatter(die2Start, 0.82, false);

    // Occasional crisp die-on-die kiss on the board
    if (Math.random() < 0.65) {
      this.triggerBoneClink(ctx, die2Start + 0.085 + Math.random() * 0.06, 0.55);
    }
  }

  /**
   * Weighted carved wood/ivory checker sliding gently and landing cleanly on walnut wood.
   */
  public playMove(isBearOff = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    // Subtle satin-varnish wood slide whisper right before setting down
    this.fireImpulseMode(ctx, t, 1350 * jitter, 1.5, 0.008, 0.032, 0.065);

    // Weighted solid disc drop onto hollow walnut cavity
    const dropAt = t + 0.022;
    this.fireImpulseMode(
      ctx,
      dropAt,
      (isBearOff ? 175 : 215) * jitter,
      4.5,
      0.004,
      0.044,
      0.52
    );
    this.fireImpulseMode(
      ctx,
      dropAt,
      (isBearOff ? 780 : 960) * jitter,
      4.2,
      0.0025,
      0.022,
      0.32
    );
    this.fireImpulseMode(
      ctx,
      dropAt,
      (isBearOff ? 2250 : 2750) * jitter,
      3.0,
      0.0015,
      0.011,
      0.19
    );

    // Clicking against neighboring stacked checker when bearing off into tray
    if (isBearOff) {
      this.triggerBoneClink(ctx, dropAt + 0.028, 0.45);
    }
  }

  /**
   * Crisp authoritative blot-hit: sharp checker-on-checker bone/wood clack
   * followed by the captured checker landing on the raised central walnut bar!
   */
  public playHit(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // 1. Sharp checker-striking-checker clack
    this.triggerBoneClink(ctx, t, 0.95);
    this.fireImpulseMode(ctx, t, 310, 4.0, 0.004, 0.045, 0.48);
    this.fireImpulseMode(ctx, t, 1480, 4.2, 0.002, 0.018, 0.38);

    // 2. Hit checker bouncing onto the raised central walnut bar 75ms later
    const barAt = t + 0.078;
    this.triggerSingleDieClack(ctx, barAt, 0.72, true);
    this.triggerSingleDieClack(ctx, barAt + 0.042, 0.34, true);
  }

  /**
   * Heavy solid antique-brass doubling cube placed decisively on the walnut shelf.
   */
  public playDouble(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    this.fireImpulseMode(ctx, t, 165, 3.8, 0.005, 0.06, 0.56);
    this.fireImpulseMode(ctx, t, 640, 4.5, 0.003, 0.032, 0.32);
    // Subtle heavy antique brass metallic ping
    this.fireImpulseMode(ctx, t + 0.002, 2950, 14.0, 0.002, 0.085, 0.15);
  }

  /**
   * Quiet crisp wooden mechanical chess-clock tick during final 5 seconds.
   */
  public playTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.fireImpulseMode(ctx, t, 3100, 5.5, 0.001, 0.012, 0.16);
    this.fireImpulseMode(ctx, t, 1180, 4.5, 0.0015, 0.016, 0.11);
  }

  /**
   * Subtle warm wooden-plucked chime for incoming friend/match invites.
   */
  public playInviteChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.1);
      gain.gain.setValueAtTime(0.0001, t + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.11, t + idx * 0.1 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.1 + 0.28);
      osc.connect(gain);
      this.routeToRoom(gain);
      osc.start(t + idx * 0.1);
      osc.stop(t + idx * 0.1 + 0.3);
    });
  }

  /**
   * Soft organic pop when sending a banter reaction or sticker.
   */
  public playReaction(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.fireImpulseMode(ctx, t, 880, 3.2, 0.003, 0.025, 0.14);
    this.fireImpulseMode(ctx, t + 0.028, 1650, 4.0, 0.002, 0.028, 0.16);
  }

  /**
   * Warm traditional Persian Santur hammered-string chord on round/match victory.
   */
  public playGameEnd(won: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = won ? [293.66, 369.99, 440.0, 587.33] : [329.63, 293.66, 220.0];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.095;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      harm.frequency.setValueAtTime(freq * 2, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(gain);
      harm.connect(gain);
      this.routeToRoom(gain);
      osc.start(start);
      harm.start(start);
      osc.stop(start + 0.7);
      harm.stop(start + 0.7);
    });
  }
}

export const soundEngine = new SoundEngine();
```

---

### `src/game/stickers.ts`
```ts
import titleKhatamBg from '../assets/images/title_khatam_bg_1797277951139.jpg';
import woodWalnutTexture from '../assets/images/wood_walnut_texture_1797277953855.jpg';
import iranianWalnutBurl from '../assets/images/iranian_walnut_burl_1797299464745.jpg';
import walnutInlayFloor from '../assets/images/walnut_inlay_floor_1797299480806.jpg';
import persianSilkCarpet from '../assets/images/persian_silk_carpet_1797299592359.jpg';
import persepolisBoardWood from '../assets/images/persepolis_board_wood_1797297136791.jpg';
import persepolisTableBg from '../assets/images/persepolis_table_bg_1797297137620.jpg';
import checkerIvoryReal from '../assets/images/checker_ivory_real_1797297527839.jpg';
import checkerEbonyReal from '../assets/images/checker_ebony_real_1797297526626.jpg';
import veneerMahoganyGrain from '../assets/images/veneer_mahogany_grain_1797297546487.jpg';
import veneerMapleIvory from '../assets/images/veneer_maple_ivory_1797297547229.jpg';
import stickerChay from '../assets/images/sticker_chay_1797277953529.jpg';
import stickerDiceKing from '../assets/images/sticker_dice_king_1797277953004.jpg';
import stickerTeaMaster from '../assets/images/sticker_tea_master_1797277953918.jpg';
import stickerShockedCat from '../assets/images/sticker_shocked_cat_1797277955805.jpg';

export interface QuickReactionItem {
  id: string;
  emoji: string;
  label: string;
}

export interface StickerItem {
  id: string;
  packId: 'teahouse' | 'banter' | 'royal';
  caption: string;
  imageSrc?: string;
  svgArt?:
    | 'samovar'
    | 'clap_star'
    | 'lucky_dice'
    | 'mars_alarm'
    | 'thinking_cup'
    | 'lets_go'
    | 'evil_eye'
    | 'oops_checker'
    | 'crown_hero'
    | 'golden_dice'
    | 'khatam_seal'
    | 'destiny_compass'
    | 'lion_shield'
    | 'rose_salute';
  accent: string;
}

export interface StickerPack {
  id: 'teahouse' | 'banter' | 'royal';
  title: string;
  subtitle: string;
}

export const TITLE_BG_IMAGE = titleKhatamBg;
export const WALNUT_WOOD_IMAGE = woodWalnutTexture;
export const IRANIAN_WALNUT_BURL_IMG = iranianWalnutBurl;
export const WALNUT_INLAY_FLOOR_IMG = walnutInlayFloor;
export const PERSIAN_SILK_CARPET_IMG = persianSilkCarpet;
export const PERSEPOLIS_BOARD_WOOD = persepolisBoardWood;
export const PERSEPOLIS_TABLE_BG = persepolisTableBg;
export const CHECKER_IVORY_IMG = checkerIvoryReal;
export const CHECKER_EBONY_IMG = checkerEbonyReal;
export const VENEER_MAHOGANY_IMG = veneerMahoganyGrain;
export const VENEER_MAPLE_IMG = veneerMapleIvory;

export const QUICK_REACTIONS: QuickReactionItem[] = [
  { id: 'qr_fire', emoji: '🔥', label: 'عجب حرکتی!' },
  { id: 'qr_sixes', emoji: '🎲', label: 'جفت شش!' },
  { id: 'qr_laugh', emoji: '😂', label: 'ای بابا!' },
  { id: 'qr_clap', emoji: '👏', label: 'آفرین!' },
  { id: 'qr_shock', emoji: '😱', label: 'وای مارس!' },
  { id: 'qr_tea', emoji: '☕', label: 'چایی بیار!' },
];

export const STICKER_PACKS: StickerPack[] = [
  {
    id: 'teahouse',
    title: 'قهوه‌خانه',
    subtitle: 'استیکرهای سنتی و اختصاصی',
  },
  {
    id: 'banter',
    title: 'کل‌کل نرد',
    subtitle: 'شوخی و کری‌خوانی دوستانه',
  },
  {
    id: 'royal',
    title: 'تاج و خاتم',
    subtitle: 'نشان‌های پهلوانی و کلاسیک',
  },
];

export const STICKERS: StickerItem[] = [
  {
    id: 'st_chay',
    packId: 'teahouse',
    caption: 'چایی دم کشید!',
    imageSrc: stickerChay,
    accent: '#D97706',
  },
  {
    id: 'st_dice_king',
    packId: 'teahouse',
    caption: 'سلطان جفت شش!',
    imageSrc: stickerDiceKing,
    accent: '#059669',
  },
  {
    id: 'st_tea_master',
    packId: 'teahouse',
    caption: 'استاد تخته‌ام!',
    imageSrc: stickerTeaMaster,
    accent: '#B45309',
  },
  {
    id: 'st_shocked_cat',
    packId: 'teahouse',
    caption: 'وای زدی منو!',
    imageSrc: stickerShockedCat,
    accent: '#DC2626',
  },
  {
    id: 'st_samovar',
    packId: 'teahouse',
    caption: 'صفا باشه!',
    svgArt: 'samovar',
    accent: '#D97706',
  },
  {
    id: 'st_clap_star',
    packId: 'teahouse',
    caption: 'دست‌مریزاد!',
    svgArt: 'clap_star',
    accent: '#0D9488',
  },
  {
    id: 'st_lucky',
    packId: 'banter',
    caption: 'شانس آوردی!',
    svgArt: 'lucky_dice',
    accent: '#EAB308',
  },
  {
    id: 'st_mars',
    packId: 'banter',
    caption: 'مارس نشی!',
    svgArt: 'mars_alarm',
    accent: '#EF4444',
  },
  {
    id: 'st_think',
    packId: 'banter',
    caption: 'فکر کن عمو!',
    svgArt: 'thinking_cup',
    accent: '#0284C7',
  },
  {
    id: 'st_go',
    packId: 'banter',
    caption: 'بزن بریم!',
    svgArt: 'lets_go',
    accent: '#16A34A',
  },
  {
    id: 'st_nazar',
    packId: 'banter',
    caption: 'چشم نخوری!',
    svgArt: 'evil_eye',
    accent: '#2563EB',
  },
  {
    id: 'st_oops',
    packId: 'banter',
    caption: 'ای وای سوختم!',
    svgArt: 'oops_checker',
    accent: '#F97316',
  },
  {
    id: 'st_hero',
    packId: 'royal',
    caption: 'پهلوان میدان!',
    svgArt: 'crown_hero',
    accent: '#CA8A04',
  },
  {
    id: 'st_gold_dice',
    packId: 'royal',
    caption: 'تاس طلایی!',
    svgArt: 'golden_dice',
    accent: '#D97706',
  },
  {
    id: 'st_khatam',
    packId: 'royal',
    caption: 'خاتم پیروزی!',
    svgArt: 'khatam_seal',
    accent: '#0F766E',
  },
  {
    id: 'st_destiny',
    packId: 'royal',
    caption: 'تقدیر نرد!',
    svgArt: 'destiny_compass',
    accent: '#7C3AED',
  },
  {
    id: 'st_shield',
    packId: 'royal',
    caption: 'خانه بسته شد!',
    svgArt: 'lion_shield',
    accent: '#B91C1C',
  },
  {
    id: 'st_salute',
    packId: 'royal',
    caption: 'نوش جان!',
    svgArt: 'rose_salute',
    accent: '#BE185D',
  },
];

export function getStickerById(id?: string): StickerItem | undefined {
  if (!id) return undefined;
  return STICKERS.find((s) => s.id === id);
}
```

---

### `src/game/onlineClient.ts`
```ts
import Peer, { type DataConnection } from 'peerjs';
import {
  applyMove,
  applyOpeningRoll,
  applyRollDice,
  canConfirmTurn,
  confirmTurn,
  createInitialMatch,
  createNextRound,
  offerDouble,
  resignRound,
  respondToDouble,
  rollDieRandom,
  swapDiceOrder,
  undoLastMove,
} from './backgammon';
import type {
  ClientMessage,
  OnlinePlayerInfo,
  RoomSnapshot,
  ServerMessage,
} from './protocol';
import type { MatchState, MoveStep, PlayerColor, ReactionPayload } from './types';

const PEER_PREFIX = 'tn-shah-v1-';

export function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return 'player-ssr';
  const key = 'takhteh_nard_player_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

type MessageHandler = (msg: ServerMessage) => void;
type StatusHandler = (status: 'idle' | 'connecting' | 'connected' | 'disconnected') => void;

type WireEnvelope =
  | { kind: 'client_msg'; senderId: string; msg: ClientMessage }
  | { kind: 'server_msg'; msg: ServerMessage };

function randomRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function sanitizeName(name: string | undefined, fallback: string): string {
  const cleaned = (name ?? '').trim().slice(0, 18);
  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * 100% Serverless Online Multiplayer Engine (GitHub Pages compatible!).
 * Uses PeerJS (WebRTC DataChannels over public STUN + PeerJS cloud signaling)
 * AND a BroadcastChannel bridge so two tabs on the same browser also connect
 * instantaneously with zero backend server!
 */
export class ServerlessOnlineClient {
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private channel: BroadcastChannel | null = null;
  private role: 'host' | 'guest' | null = null;
  private onMessage: MessageHandler;
  private onStatus: StatusHandler;

  // Authoritative state held when this client is the room host ('white')
  private hostRoom: {
    roomCode: string;
    status: 'waiting' | 'playing';
    players: { white: OnlinePlayerInfo | null; black: OnlinePlayerInfo | null };
    match: MatchState;
    rematchVotes: { white: boolean; black: boolean };
  } | null = null;

  private joinTimeout: number | null = null;

  constructor(onMessage: MessageHandler, onStatus: StatusHandler) {
    this.onMessage = onMessage;
    this.onStatus = onStatus;
  }

  public disconnect(): void {
    if (this.joinTimeout) {
      window.clearTimeout(this.joinTimeout);
      this.joinTimeout = null;
    }
    if (this.conn) {
      try {
        this.conn.close();
      } catch {
        // ignore
      }
      this.conn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
    }
    if (this.channel) {
      try {
        this.channel.close();
      } catch {
        // ignore
      }
      this.channel = null;
    }
    this.hostRoom = null;
    this.role = null;
    this.onStatus('idle');
  }

  private getPeerConfig() {
    return {
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun.cloudflare.com:3478' },
        ],
      },
    };
  }

  private snapshotHostRoom(): RoomSnapshot | null {
    if (!this.hostRoom) return null;
    return {
      roomCode: this.hostRoom.roomCode,
      status: this.hostRoom.status,
      players: {
        white: this.hostRoom.players.white
          ? { ...this.hostRoom.players.white }
          : null,
        black: this.hostRoom.players.black
          ? { ...this.hostRoom.players.black }
          : null,
      },
      match: this.hostRoom.match,
      rematchVotes: { ...this.hostRoom.rematchVotes },
    };
  }

  private sendToGuest(msg: ServerMessage): void {
    const env: WireEnvelope = { kind: 'server_msg', msg };
    if (this.conn && this.conn.open) {
      this.conn.send(env);
    }
    if (this.channel) {
      this.channel.postMessage(env);
    }
  }

  private broadcastHostRoom(): void {
    const snap = this.snapshotHostRoom();
    if (!snap) return;
    const msg: ServerMessage = { type: 'room_updated', room: snap };
    this.onMessage(msg);
    this.sendToGuest(msg);
  }

  private startOpeningRoll(): void {
    if (!this.hostRoom) return;
    let w = rollDieRandom();
    let b = rollDieRandom();
    while (w === b) {
      w = rollDieRandom();
      b = rollDieRandom();
    }
    this.hostRoom.match = applyOpeningRoll(this.hostRoom.match, w, b);
  }

  public createRoom(playerName: string, targetScore: number): string {
    this.disconnect();
    this.role = 'host';
    this.onStatus('connecting');

    const code = randomRoomCode();
    const myId = getOrCreatePlayerId();
    const cleanName = sanitizeName(playerName, 'بازیکن ۱');

    this.hostRoom = {
      roomCode: code,
      status: 'waiting',
      players: {
        white: {
          playerId: myId,
          name: cleanName,
          color: 'white',
          connected: true,
        },
        black: null,
      },
      match: createInitialMatch(targetScore),
      rematchVotes: { white: false, black: false },
    };

    // 1. Open same-browser BroadcastChannel for instant local tab testing
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`${PEER_PREFIX}${code}`);
      this.channel.onmessage = (ev) => {
        const data = ev.data as WireEnvelope;
        if (data?.kind === 'client_msg') {
          this.handleHostAction(data.msg, 'black');
        }
      };
    }

    // 2. Open PeerJS P2P listener for real cross-phone internet play
    const peer = new Peer(`${PEER_PREFIX}${code}`, this.getPeerConfig());
    this.peer = peer;

    let roomAnnounced = false;
    const announceReady = () => {
      if (roomAnnounced || !this.hostRoom) return;
      roomAnnounced = true;
      this.onStatus('connected');
      const snap = this.snapshotHostRoom()!;
      this.onMessage({ type: 'room_joined', room: snap, yourColor: 'white' });
    };

    // Announce immediately once PeerJS registers (or after short grace if signaling is slow)
    const fallbackTimer = window.setTimeout(announceReady, 1800);

    peer.on('open', () => {
      window.clearTimeout(fallbackTimer);
      announceReady();
    });

    peer.on('connection', (incoming) => {
      if (this.conn && this.conn.open) {
        incoming.close();
        return;
      }
      this.conn = incoming;
      incoming.on('data', (raw) => {
        const env = raw as WireEnvelope;
        if (env?.kind === 'client_msg') {
          this.handleHostAction(env.msg, 'black');
        }
      });
      incoming.on('close', () => {
        if (this.hostRoom?.players.black) {
          this.hostRoom.players.black.connected = false;
          this.broadcastHostRoom();
        }
      });
    });

    peer.on('error', (err) => {
      window.clearTimeout(fallbackTimer);
      // If ID taken, retry once with a fresh code
      if (err.type === 'unavailable-id') {
        this.createRoom(playerName, targetScore);
        return;
      }
      // Still allow local BroadcastChannel room if PeerJS signaling is unreachable
      announceReady();
    });

    return code;
  }

  public joinRoom(roomCode: string, playerName: string): void {
    this.disconnect();
    this.role = 'guest';
    this.onStatus('connecting');

    const normalized = roomCode
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .trim()
      .toUpperCase();
    const myId = getOrCreatePlayerId();
    const cleanName = sanitizeName(playerName, 'بازیکن ۲');

    const joinPayload: ClientMessage = {
      type: 'join_room',
      roomCode: normalized,
      playerId: myId,
      playerName: cleanName,
    };

    let joined = false;

    this.joinTimeout = window.setTimeout(() => {
      if (!joined) {
        this.onMessage({
          type: 'error',
          code: 'ROOM_NOT_FOUND',
          message:
            'اتصال به اتاق برقرار نشد. کد ۴ رقمی را بررسی کنید و مطمئن شوید میزبان در صفحه اتاق منتظر است.',
        });
        this.disconnect();
      }
    }, 9000);

    // 1. Try BroadcastChannel first (instant if same browser)
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`${PEER_PREFIX}${normalized}`);
      this.channel.onmessage = (ev) => {
        const env = ev.data as WireEnvelope;
        if (env?.kind === 'server_msg') {
          if (env.msg.type === 'room_joined' || env.msg.type === 'room_updated') {
            joined = true;
            if (this.joinTimeout) {
              window.clearTimeout(this.joinTimeout);
              this.joinTimeout = null;
            }
            this.onStatus('connected');
          }
          this.onMessage(env.msg);
        }
      };
      this.channel.postMessage({
        kind: 'client_msg',
        senderId: myId,
        msg: joinPayload,
      } satisfies WireEnvelope);
    }

    // 2. Connect via PeerJS P2P across the internet
    const peer = new Peer(this.getPeerConfig());
    this.peer = peer;

    peer.on('open', () => {
      if (joined) return;
      const conn = peer.connect(`${PEER_PREFIX}${normalized}`, {
        reliable: true,
      });
      this.conn = conn;

      conn.on('open', () => {
        if (joined) return;
        this.onStatus('connected');
        conn.send({
          kind: 'client_msg',
          senderId: myId,
          msg: joinPayload,
        } satisfies WireEnvelope);
      });

      conn.on('data', (raw) => {
        const env = raw as WireEnvelope;
        if (env?.kind === 'server_msg') {
          if (env.msg.type === 'room_joined' || env.msg.type === 'room_updated') {
            joined = true;
            if (this.joinTimeout) {
              window.clearTimeout(this.joinTimeout);
              this.joinTimeout = null;
            }
          }
          this.onMessage(env.msg);
        }
      });

      conn.on('close', () => {
        if (joined) {
          this.onStatus('disconnected');
        }
      });

      conn.on('error', () => {
        // Wait for joinTimeout or BroadcastChannel
      });
    });

    peer.on('error', () => {
      // Wait for BroadcastChannel or joinTimeout
    });
  }

  public send(msg: ClientMessage): void {
    if (msg.type === 'leave_room') {
      this.disconnect();
      return;
    }

    if (this.role === 'host') {
      this.handleHostAction(msg, 'white');
      return;
    }

    if (this.role === 'guest') {
      const env: WireEnvelope = {
        kind: 'client_msg',
        senderId: getOrCreatePlayerId(),
        msg,
      };
      if (this.conn && this.conn.open) {
        this.conn.send(env);
      } else if (this.channel) {
        this.channel.postMessage(env);
      }
    }
  }

  private handleHostAction(msg: ClientMessage, actor: PlayerColor): void {
    const room = this.hostRoom;
    if (!room) return;

    if (msg.type === 'join_room' && actor === 'black') {
      if (room.players.black && room.players.black.playerId !== msg.playerId) {
        this.sendToGuest({
          type: 'error',
          code: 'ROOM_FULL',
          message: 'این اتاق تکمیل شده است.',
        });
        return;
      }

      const alreadyStarted = room.status === 'playing';
      room.players.black = {
        playerId: msg.playerId,
        name: sanitizeName(msg.playerName, 'بازیکن ۲'),
        color: 'black',
        connected: true,
      };
      room.status = 'playing';
      if (!alreadyStarted) {
        this.startOpeningRoll();
      }

      const snap = this.snapshotHostRoom()!;
      this.sendToGuest({
        type: 'room_joined',
        room: snap,
        yourColor: 'black',
      });
      this.onMessage({ type: 'room_updated', room: snap });
      return;
    }

    if (msg.type === 'send_reaction') {
      const senderInfo = room.players[actor];
      const payload: ReactionPayload = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sender: actor,
        senderName:
          senderInfo?.name ?? (actor === 'white' ? 'سفید' : 'سیاه'),
        kind: msg.kind,
        stickerId: msg.stickerId,
        emoji: msg.emoji,
        text: (msg.text ?? '').slice(0, 40),
        timestamp: Date.now(),
      };
      const serverMsg: ServerMessage = { type: 'reaction', reaction: payload };
      this.onMessage(serverMsg);
      this.sendToGuest(serverMsg);
      return;
    }

    if (room.status !== 'playing') return;

    if (msg.type === 'roll_dice') {
      if (room.match.phase !== 'rolling' || room.match.turn !== actor) return;
      room.match = applyRollDice(room.match, rollDieRandom(), rollDieRandom());
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'move') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      const next = applyMove(room.match, msg.move);
      if (next !== room.match) {
        room.match = next;
        this.broadcastHostRoom();
      }
      return;
    }

    if (msg.type === 'move_chain') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      let cur = room.match;
      for (const step of msg.moves) {
        cur = applyMove(cur, step);
      }
      if (cur !== room.match) {
        room.match = cur;
        this.broadcastHostRoom();
      }
      return;
    }

    if (msg.type === 'undo') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      room.match = undoLastMove(room.match);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'swap_dice') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      room.match = swapDiceOrder(room.match);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'confirm_turn') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      if (canConfirmTurn(room.match)) {
        room.match = confirmTurn(room.match);
        this.broadcastHostRoom();
      }
      return;
    }

    if (msg.type === 'offer_double') {
      if (room.match.phase !== 'rolling' || room.match.turn !== actor) return;
      room.match = offerDouble(room.match, actor);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'respond_double') {
      if (
        room.match.phase !== 'doubling_offer' ||
        room.match.pendingDoubleFrom === actor
      ) {
        return;
      }
      room.match = respondToDouble(room.match, Boolean(msg.accept));
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'resign_round') {
      if (
        room.match.phase === 'round_over' ||
        room.match.phase === 'match_over'
      ) {
        return;
      }
      room.match = resignRound(room.match, actor);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'next_round') {
      if (room.match.phase !== 'round_over') return;
      room.match = createNextRound(room.match);
      this.startOpeningRoll();
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'request_rematch') {
      if (room.match.phase !== 'match_over') return;
      room.rematchVotes[actor] = true;
      if (room.rematchVotes.white && room.rematchVotes.black) {
        room.match = createInitialMatch(room.match.targetScore);
        room.rematchVotes = { white: false, black: false };
        this.startOpeningRoll();
      }
      this.broadcastHostRoom();
    }
  }
}

export type { MoveStep };
```

---

### `src/game/friendsClient.ts`
```ts
import Peer, { type DataConnection } from 'peerjs';

const USER_PEER_PREFIX = 'tn-usr-v1-';
const SOCIAL_BUS_NAME = 'tn-social-bus-v1';
const STORAGE_MY_CODE = 'tn_my_friend_code_v1';
const STORAGE_FRIENDS = 'tn_friends_list_v1';
const STORAGE_PENDING_REQS = 'tn_friend_reqs_v1';

export interface FriendRecord {
  code: string;
  name: string;
  addedAt: number;
  lastSeen?: number;
}

export interface IncomingFriendRequest {
  id: string;
  fromCode: string;
  fromName: string;
  timestamp: number;
}

export interface IncomingGameInvite {
  id: string;
  fromCode: string;
  fromName: string;
  roomCode: string;
  targetScore: number;
  timestamp: number;
}

type SocialPacket =
  | { type: 'presence_ping'; fromCode: string; fromName: string }
  | { type: 'presence_pong'; fromCode: string; fromName: string }
  | { type: 'friend_request'; fromCode: string; fromName: string }
  | { type: 'friend_accept'; fromCode: string; fromName: string }
  | {
      type: 'game_invite';
      inviteId: string;
      fromCode: string;
      fromName: string;
      roomCode: string;
      targetScore: number;
    };

interface BusEnvelope {
  targetCode: string;
  packet: SocialPacket;
}

export function normalizeFriendCode(raw: string): string {
  return raw
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[^0-9]/g, '')
    .slice(0, 6);
}

export function getOrCreateMyFriendCode(): string {
  if (typeof window === 'undefined') return '100001';
  let code = localStorage.getItem(STORAGE_MY_CODE);
  if (!code || !/^\d{6}$/.test(code)) {
    code = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem(STORAGE_MY_CODE, code);
  }
  return code;
}

export function loadSavedFriends(): FriendRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_FRIENDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (f): f is FriendRecord =>
        f && typeof f.code === 'string' && typeof f.name === 'string'
    );
  } catch {
    return [];
  }
}

export function saveFriendsList(list: FriendRecord[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_FRIENDS, JSON.stringify(list));
}

export function loadPendingFriendRequests(): IncomingFriendRequest[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_PENDING_REQS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePendingFriendRequests(list: IncomingFriendRequest[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_PENDING_REQS, JSON.stringify(list));
}

export interface FriendsCallbacks {
  onPresenceUpdate: (code: string, online: boolean, name?: string) => void;
  onIncomingFriendRequest: (req: IncomingFriendRequest) => void;
  onFriendAccepted: (friend: FriendRecord) => void;
  onIncomingGameInvite: (invite: IncomingGameInvite) => void;
}

/**
 * 100% Serverless P2P Friends, Live Online Presence & Game Invites Client.
 * Zero Firebase, zero custom backend — works statically on GitHub Pages via
 * PeerJS WebRTC + same-browser BroadcastChannel for instant multi-tab sync!
 */
export class ServerlessFriendsClient {
  private peer: Peer | null = null;
  private bus: BroadcastChannel | null = null;
  private myCode: string;
  private getMyName: () => string;
  private callbacks: FriendsCallbacks;
  private destroyed = false;

  constructor(
    myCode: string,
    getMyName: () => string,
    callbacks: FriendsCallbacks
  ) {
    this.myCode = myCode;
    this.getMyName = getMyName;
    this.callbacks = callbacks;
    this.init();
  }

  private getPeerConfig() {
    return {
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun.cloudflare.com:3478' },
        ],
      },
    };
  }

  private init(): void {
    if (typeof window === 'undefined') return;

    // 1. Same-browser BroadcastChannel bus (instantaneous for local/multi-tab testing)
    if (typeof BroadcastChannel !== 'undefined') {
      this.bus = new BroadcastChannel(SOCIAL_BUS_NAME);
      this.bus.onmessage = (ev) => {
        const env = ev.data as BusEnvelope;
        if (env && env.targetCode === this.myCode && env.packet) {
          this.handlePacket(env.packet);
        }
      };
    }

    // 2. PeerJS persistent personal listener for cross-device internet presence & invites
    try {
      const peer = new Peer(
        `${USER_PEER_PREFIX}${this.myCode}`,
        this.getPeerConfig()
      );
      this.peer = peer;

      peer.on('connection', (conn: DataConnection) => {
        conn.on('data', (raw) => {
          const pkt = raw as SocialPacket;
          if (pkt && typeof pkt.type === 'string') {
            this.handlePacket(pkt, conn);
          }
        });
      });

      peer.on('error', () => {
        // Keep BroadcastChannel alive even if STUN/PeerJS signaling is slow
      });
    } catch {
      // Ignore if WebRTC unavailable
    }
  }

  private handlePacket(pkt: SocialPacket, replyConn?: DataConnection): void {
    if (this.destroyed) return;

    if (pkt.type === 'presence_ping') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      const pong: SocialPacket = {
        type: 'presence_pong',
        fromCode: this.myCode,
        fromName: this.getMyName(),
      };
      if (replyConn && replyConn.open) {
        replyConn.send(pong);
      } else {
        this.sendToPeer(pkt.fromCode, pong);
      }
      return;
    }

    if (pkt.type === 'presence_pong') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      return;
    }

    if (pkt.type === 'friend_request') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      this.callbacks.onIncomingFriendRequest({
        id: `fr-${pkt.fromCode}-${Date.now()}`,
        fromCode: pkt.fromCode,
        fromName: pkt.fromName,
        timestamp: Date.now(),
      });
      return;
    }

    if (pkt.type === 'friend_accept') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      this.callbacks.onFriendAccepted({
        code: pkt.fromCode,
        name: pkt.fromName,
        addedAt: Date.now(),
        lastSeen: Date.now(),
      });
      return;
    }

    if (pkt.type === 'game_invite') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      this.callbacks.onIncomingGameInvite({
        id: pkt.inviteId,
        fromCode: pkt.fromCode,
        fromName: pkt.fromName,
        roomCode: pkt.roomCode,
        targetScore: pkt.targetScore,
        timestamp: Date.now(),
      });
    }
  }

  private sendToPeer(
    targetCode: string,
    packet: SocialPacket,
    onResult?: (delivered: boolean) => void
  ): void {
    const clean = normalizeFriendCode(targetCode);
    if (!clean || clean === this.myCode) {
      onResult?.(false);
      return;
    }

    // 1. Always post on BroadcastChannel (same-browser instant)
    if (this.bus) {
      this.bus.postMessage({
        targetCode: clean,
        packet,
      } satisfies BusEnvelope);
    }

    // 2. Dial over PeerJS WebRTC
    if (!this.peer || this.peer.destroyed || this.peer.disconnected) {
      onResult?.(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      onResult?.(ok);
    };

    try {
      const conn = this.peer.connect(`${USER_PEER_PREFIX}${clean}`, {
        reliable: true,
      });

      const timer = window.setTimeout(() => {
        finish(false);
        try {
          conn.close();
        } catch {
          // ignore
        }
      }, 4500);

      conn.on('open', () => {
        conn.send(packet);
        finish(true);
        // Keep briefly open to receive immediate presence_pong if ping
        window.setTimeout(() => {
          window.clearTimeout(timer);
          try {
            conn.close();
          } catch {
            // ignore
          }
        }, 1200);
      });

      conn.on('data', (raw) => {
        const reply = raw as SocialPacket;
        if (reply && typeof reply.type === 'string') {
          this.handlePacket(reply);
        }
      });

      conn.on('error', () => {
        window.clearTimeout(timer);
        finish(false);
      });
    } catch {
      finish(false);
    }
  }

  public pingFriends(codes: string[]): void {
    const pkt: SocialPacket = {
      type: 'presence_ping',
      fromCode: this.myCode,
      fromName: this.getMyName(),
    };
    for (const code of codes) {
      this.sendToPeer(code, pkt, (ok) => {
        if (!ok) {
          // Only mark offline if not confirmed via BroadcastChannel shortly
          window.setTimeout(() => {
            // Presence map handles staleness cleanly in App
          }, 200);
        }
      });
    }
  }

  public sendFriendRequest(
    targetCode: string,
    onResult?: (deliveredOnline: boolean) => void
  ): void {
    this.sendToPeer(
      targetCode,
      {
        type: 'friend_request',
        fromCode: this.myCode,
        fromName: this.getMyName(),
      },
      onResult
    );
  }

  public acceptFriendRequest(targetCode: string): void {
    this.sendToPeer(targetCode, {
      type: 'friend_accept',
      fromCode: this.myCode,
      fromName: this.getMyName(),
    });
  }

  public sendGameInvite(
    targetCode: string,
    roomCode: string,
    targetScore: number,
    onResult?: (delivered: boolean) => void
  ): void {
    this.sendToPeer(
      targetCode,
      {
        type: 'game_invite',
        inviteId: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fromCode: this.myCode,
        fromName: this.getMyName(),
        roomCode,
        targetScore,
      },
      onResult
    );
  }

  public destroy(): void {
    this.destroyed = true;
    try {
      this.bus?.close();
    } catch {
      // ignore
    }
    try {
      this.peer?.destroy();
    } catch {
      // ignore
    }
    this.bus = null;
    this.peer = null;
  }
}
```

---

### `src/components/BackgammonBoard3D.tsx`
```tsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  barIndexOf,
  offIndexOf,
  type TargetMoveChain,
} from '../game/backgammon';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';
import {
  createHammeredBronzeBumpTexture,
  createLuxuryDiePbrSet,
  createSoftRoundedShadowTexture,
  createWallAoStripTexture,
  derivePbrMapsFromImage,
  type LuxuryDieFaceSet,
} from '../game/pbrMaterials';
import { soundEngine } from '../game/sound';
import {
  CHECKER_EBONY_IMG,
  CHECKER_IVORY_IMG,
  IRANIAN_WALNUT_BURL_IMG,
  PERSIAN_SILK_CARPET_IMG,
  VENEER_MAHOGANY_IMG,
  VENEER_MAPLE_IMG,
  WALNUT_INLAY_FLOOR_IMG,
} from '../game/stickers';
import type { BoardTheme, MatchState, MoveStep, PlayerColor } from '../game/types';

export type CameraPreset = '3d' | 'top';

interface BackgammonBoard3DProps {
  match: MatchState;
  perspective: PlayerColor;
  theme: BoardTheme;
  cameraPreset: CameraPreset;
  lang: Lang;
  t: TranslationDict;
  canInteract: boolean;
  legalMoves: MoveStep[];
  combinedTargets: Map<number, TargetMoveChain>;
  selectedFrom: number | null;
  rollTriggerKey: number;
  onSelectPoint: (pointIndex: number) => void;
  onSelectBar: (color: PlayerColor) => void;
  onSelectBearOff: (color: PlayerColor) => void;
  onRollClick: () => void;
}

// Reusable scratch math objects (zero GC inside animation loop)
const _v3A = new THREE.Vector3();
const _qA = new THREE.Quaternion();
const _qB = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);
const _pointer = new THREE.Vector2();

// Physical Board World Dimensions
const COL_W = 1.08;
const QUAD_W = COL_W * 6; // 6.48
const BAR_W = 1.36;
const HALF_INNER_Z = 5.15; // Playfield Z: -5.15 to +5.15 (total 10.30)
const LEFT_START_X = -(BAR_W / 2 + QUAD_W); // -7.16
const RIGHT_START_X = BAR_W / 2; // +0.68
const TRAY_WALL_X = RIGHT_START_X + QUAD_W + 0.24; // +7.40
const TRAY_CENTER_X = TRAY_WALL_X + 0.84; // +8.24
const BOARD_CENTER_X = 0.85; // Visual center including right tray
const WALL_H = 0.84;
const WALL_THICK = 0.68;
const CHECKER_R = 0.455;
const CHECKER_H = 0.195;
const DIE_SIZE = 0.84;
const DIE_HALF = DIE_SIZE / 2;

/** Quaternion that places the given die value facing straight UP (+Y) */
function quaternionForDieFace(val: number, yaw: number): THREE.Quaternion {
  const qFace = new THREE.Quaternion();
  switch (val) {
    case 1:
      qFace.identity(); // +Y is 1
      break;
    case 6:
      qFace.setFromEuler(new THREE.Euler(Math.PI, 0, 0)); // -Y is 6
      break;
    case 2:
      qFace.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); // +Z is 2
      break;
    case 5:
      qFace.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); // -Z is 5
      break;
    case 3:
      qFace.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); // +X is 3
      break;
    case 4:
      qFace.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)); // -X is 4
      break;
    default:
      qFace.identity();
  }
  const qYaw = new THREE.Quaternion().setFromAxisAngle(_yAxis, yaw);
  return qYaw.multiply(qFace);
}

/**
 * Build museum-grade luxury rounded Persian camel-bone/ivory 3D die.
 * Uses a high-resolution silky RoundedBox body + 6 precision-fitted flat face plates
 * carrying analytically computed Concave Spherical Dimple NormalMaps + glossy enamel interiors.
 */
function createLuxuryDie3D(
  bodyGeo: THREE.BufferGeometry,
  faceGeo: THREE.BufferGeometry,
  pbr: LuxuryDieFaceSet
): THREE.Group {
  const group = new THREE.Group();

  const body = new THREE.Mesh(bodyGeo, pbr.bodyMaterial);
  body.name = 'dieBody';
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const d = DIE_HALF + 0.0018;
  // Opposite faces sum to 7: +Y=1, -Y=6, +Z=2, -Z=5, +X=3, -X=4
  const faceSpecs: Array<{
    val: number;
    pos: [number, number, number];
    rot: [number, number, number];
  }> = [
    { val: 1, pos: [0, d, 0], rot: [-Math.PI / 2, 0, 0] },
    { val: 6, pos: [0, -d, 0], rot: [Math.PI / 2, 0, 0] },
    { val: 2, pos: [0, 0, d], rot: [0, 0, 0] },
    { val: 5, pos: [0, 0, -d], rot: [0, Math.PI, 0] },
    { val: 3, pos: [d, 0, 0], rot: [0, Math.PI / 2, 0] },
    { val: 4, pos: [-d, 0, 0], rot: [0, -Math.PI / 2, 0] },
  ];

  for (const spec of faceSpecs) {
    const face = new THREE.Mesh(faceGeo, pbr.faceMaterials[spec.val]);
    face.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    face.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
    face.userData.dieFaceVal = spec.val;
    face.receiveShadow = true;
    group.add(face);
  }

  return group;
}

function setLuxuryDieUsedState(
  dieGroup: THREE.Group,
  used: boolean,
  pbr: LuxuryDieFaceSet
): void {
  for (const child of dieGroup.children) {
    if (!(child instanceof THREE.Mesh)) continue;
    if (child.name === 'dieBody') {
      child.material = used ? pbr.usedBodyMaterial : pbr.bodyMaterial;
    } else if (typeof child.userData.dieFaceVal === 'number') {
      const val = child.userData.dieFaceVal as number;
      child.material = used
        ? pbr.usedFaceMaterials[val]
        : pbr.faceMaterials[val];
    }
  }
}

/** Build a carved wooden/ivory LatheGeometry checker profile */
function createCheckerLatheGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(CHECKER_R - 0.03, 0),
    new THREE.Vector2(CHECKER_R, 0.025),
    new THREE.Vector2(CHECKER_R, CHECKER_H - 0.032),
    new THREE.Vector2(CHECKER_R - 0.035, CHECKER_H),
    new THREE.Vector2(CHECKER_R - 0.09, CHECKER_H),
    new THREE.Vector2(CHECKER_R - 0.11, CHECKER_H - 0.018),
    new THREE.Vector2(0.001, CHECKER_H - 0.018),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.computeVertexNormals();
  return geo;
}

/** Create crisp high-DPI CanvasTexture for brass doubling cube faces & point numbers */
function createBadgeTexture(
  text: string,
  bg: string,
  fg: string,
  border?: string,
  size = 128
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(6, 6, size - 12, size - 12, size * 0.22);
    ctx.fill();
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(4, size * 0.055);
    ctx.beginPath();
    ctx.roundRect(8, 8, size - 16, size - 16, size * 0.2);
    ctx.stroke();
  }

  ctx.fillStyle = fg;
  ctx.font = `900 ${Math.round(size * 0.48)}px Vazirmatn, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, size / 2 + size * 0.03);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface CheckerAnimState {
  mesh: THREE.Group;
  color: PlayerColor;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  currentPos: THREE.Vector3;
  animT: number; // 0..1
  inTray: boolean;
  targetRotX: number;
  lifted: boolean;
  movableGlow: boolean;
}

interface DiePhysicsState {
  group: THREE.Group;
  shadow: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  targetQuat: THREE.Quaternion;
  finalX: number;
  finalZ: number;
  rolling: boolean;
  elapsed: number;
  duration: number;
  bounces: number;
  visible: boolean;
  used: boolean;
}

interface SparkParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export function BackgammonBoard3D(props: BackgammonBoard3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  // Store imperative sync handle so React prop updates never rebuild WebGL
  const syncSceneRef = useRef<((triggerRoll?: boolean) => void) | null>(null);
  const prevRollTriggerRef = useRef<number>(props.rollTriggerKey);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Software-WebGL guard (exact Three.js skill pattern)
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x160d08);
    scene.fog = new THREE.FogExp2(0x160d08, 0.004);

    // 2. Mandatory Studio RoomEnvironment for brushed brass & lacquer speculars
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.5, 100);
    const camPosCurrent = new THREE.Vector3(BOARD_CENTER_X, 18.2, 8.6);
    const camTargetCurrent = new THREE.Vector3(BOARD_CENTER_X, -0.1, 0.25);
    camera.position.copy(camPosCurrent);
    camera.lookAt(camTargetCurrent);

    // 3. Dramatic Warm Persian Parlor Raking Studio Lighting Rig
    renderer.toneMappingExposure = 1.08;
    const hemiLight = new THREE.HemisphereLight(0xffe1b5, 0x1a0d06, 0.44);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe7bd, 2.75);
    keyLight.position.set(-7.5, 14.5, 9.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 40;
    keyLight.shadow.camera.left = -13;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.00035;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8d4f5, 0.62);
    rimLight.position.set(11.5, 9.5, -10.5);
    scene.add(rimLight);

    const lanternWarmPoint = new THREE.PointLight(0xffa947, 1.85, 26, 1.45);
    lanternWarmPoint.position.set(-9.5, 5.8, -4.5);
    scene.add(lanternWarmPoint);

    // 4. Load Real Photographic Textures & Auto-Derive Matched PBR Bump + Roughness Maps!
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texLoader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    let sceneReadyForTexRedraw = false;

    const loadTex = (
      url: string,
      opts?: {
        repeatX?: number;
        repeatY?: number;
        cropScale?: number;
        onImageReady?: (img: HTMLImageElement) => void;
      }
    ) => {
      const tex = texLoader.load(url, (loaded) => {
        loaded.needsUpdate = true;
        if (opts?.onImageReady && loaded.image instanceof HTMLImageElement) {
          opts.onImageReady(loaded.image);
        }
        if (sceneReadyForTexRedraw && !disposed) {
          renderer.render(scene, camera);
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      if (opts?.cropScale) {
        tex.center.set(0.5, 0.5);
        tex.repeat.set(opts.cropScale, opts.cropScale);
      } else if (opts?.repeatX !== undefined || opts?.repeatY !== undefined) {
        const rx = opts.repeatX ?? 1;
        const ry = opts.repeatY ?? 1;
        if (rx < 1 || ry < 1) {
          tex.center.set(0.5, 0.5);
        } else {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
        }
        tex.repeat.set(rx, ry);
      }
      loadedTextures.push(tex);
      return tex;
    };

    const attachDerivedPbr = (
      mat: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
      img: HTMLImageElement,
      pbrOpts: {
        repeatX?: number;
        repeatY?: number;
        cropScale?: number;
        minRough?: number;
        maxRough?: number;
        bumpScale?: number;
        invertHeight?: boolean;
      }
    ) => {
      const { bumpMap, roughnessMap } = derivePbrMapsFromImage(img, {
        repeatX: pbrOpts.repeatX,
        repeatY: pbrOpts.repeatY,
        cropScale: pbrOpts.cropScale,
        minRough: pbrOpts.minRough,
        maxRough: pbrOpts.maxRough,
        invertHeight: pbrOpts.invertHeight,
      });
      bumpMap.anisotropy = maxAniso;
      roughnessMap.anisotropy = maxAniso;
      loadedTextures.push(bumpMap, roughnessMap);
      mat.bumpMap = bumpMap;
      mat.bumpScale = pbrOpts.bumpScale ?? 0.04;
      mat.roughnessMap = roughnessMap;
      mat.roughness = 1.0;
      mat.needsUpdate = true;
    };

    // Core Materials declared first so texture onLoad callbacks bind matched Bump + Roughness maps!
    const carpetMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8b9a5,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.36,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xffe1be),
    });

    const walnutWallMat = new THREE.MeshPhysicalMaterial({
      color: 0x9e714a,
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.52,
      clearcoatRoughness: 0.2,
    });

    const floorMat = new THREE.MeshPhysicalMaterial({
      color: 0xb78b5f,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.44,
      clearcoatRoughness: 0.24,
    });

    const trayFloorMat = new THREE.MeshPhysicalMaterial({
      color: 0x52311b,
      roughness: 0.5,
      metalness: 0.04,
      clearcoat: 0.22,
    });

    const darkPointMat = new THREE.MeshPhysicalMaterial({
      color: 0x8d3523,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.36,
      clearcoatRoughness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const lightPointMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a36f,
      roughness: 0.34,
      metalness: 0.03,
      clearcoat: 0.36,
      clearcoatRoughness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const ivoryTopMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4e8d2,
      roughness: 0.26,
      metalness: 0.04,
      clearcoat: 0.58,
      clearcoatRoughness: 0.16,
    });

    const ebonyTopMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0b394,
      roughness: 0.3,
      metalness: 0.14,
      clearcoat: 0.52,
      clearcoatRoughness: 0.18,
    });

    const bronzeBumpTex = createHammeredBronzeBumpTexture();
    loadedTextures.push(bronzeBumpTex);

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xb88b43,
      metalness: 0.88,
      roughness: 0.31,
      bumpMap: bronzeBumpTex,
      bumpScale: 0.018,
      clearcoat: 0.24,
      clearcoatRoughness: 0.3,
    });

    const darkBrassMat = new THREE.MeshStandardMaterial({
      color: 0x4b3110,
      metalness: 0.82,
      roughness: 0.44,
    });

    // Load genuine photographic textures and derive matched Bump + Roughness PBR maps!
    const carpetTex = loadTex(PERSIAN_SILK_CARPET_IMG, {
      onImageReady: (img) =>
        attachDerivedPbr(carpetMat, img, {
          minRough: 0.82,
          maxRough: 0.98,
          bumpScale: 0.065,
        }),
    });
    carpetMat.map = carpetTex;

    const walnutTex = loadTex(IRANIAN_WALNUT_BURL_IMG, {
      repeatX: 2,
      repeatY: 1,
      onImageReady: (img) => {
        attachDerivedPbr(walnutWallMat, img, {
          repeatX: 2,
          repeatY: 1,
          minRough: 0.22,
          maxRough: 0.72,
          bumpScale: 0.052,
        });
        attachDerivedPbr(trayFloorMat, img, {
          repeatX: 1,
          repeatY: 2,
          minRough: 0.32,
          maxRough: 0.78,
          bumpScale: 0.04,
        });
      },
    });
    walnutWallMat.map = walnutTex;
    trayFloorMat.map = walnutTex;

    // Aspect-corrected 0.63x1.0 centered mapping keeps Persepolis lotus 100% circular on each 6.48x10.30 half!
    const walnutInlayTex = loadTex(WALNUT_INLAY_FLOOR_IMG, {
      repeatX: 0.63,
      repeatY: 1.0,
      onImageReady: (img) =>
        attachDerivedPbr(floorMat, img, {
          repeatX: 0.63,
          repeatY: 1.0,
          minRough: 0.24,
          maxRough: 0.74,
          bumpScale: 0.046,
        }),
    });
    floorMat.map = walnutInlayTex;

    const mahoganyTex = loadTex(VENEER_MAHOGANY_IMG, {
      repeatX: 1,
      repeatY: 1,
      onImageReady: (img) =>
        attachDerivedPbr(darkPointMat, img, {
          repeatX: 1,
          repeatY: 1,
          minRough: 0.24,
          maxRough: 0.68,
          bumpScale: 0.04,
        }),
    });
    darkPointMat.map = mahoganyTex;

    const mapleTex = loadTex(VENEER_MAPLE_IMG, {
      repeatX: 1,
      repeatY: 1,
      onImageReady: (img) =>
        attachDerivedPbr(lightPointMat, img, {
          repeatX: 1,
          repeatY: 1,
          minRough: 0.2,
          maxRough: 0.72,
          bumpScale: 0.048,
        }),
    });
    lightPointMat.map = mapleTex;

    const ivoryCheckerTex = loadTex(CHECKER_IVORY_IMG, {
      cropScale: 0.85,
      onImageReady: (img) =>
        attachDerivedPbr(ivoryTopMat, img, {
          cropScale: 0.85,
          minRough: 0.18,
          maxRough: 0.56,
          bumpScale: 0.048,
        }),
    });
    ivoryTopMat.map = ivoryCheckerTex;

    const ebonyCheckerTex = loadTex(CHECKER_EBONY_IMG, {
      cropScale: 0.82,
      onImageReady: (img) =>
        attachDerivedPbr(ebonyTopMat, img, {
          cropScale: 0.82,
          minRough: 0.2,
          maxRough: 0.6,
          bumpScale: 0.052,
        }),
    });
    ebonyTopMat.map = ebonyCheckerTex;

    // 5. Genuine Handmade Persian Tabriz Carpet Floor (+ Warm Oiled Parlor Wood Beneath)
    const oakSubFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(78, 78),
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        color: 0x52321d,
        roughness: 0.72,
        metalness: 0.02,
      })
    );
    oakSubFloor.rotation.x = -Math.PI / 2;
    oakSubFloor.position.set(BOARD_CENTER_X, -0.52, 0);
    scene.add(oakSubFloor);

    // Authentic handmade Iranian Tabriz carpet framing the walnut backgammon box!
    const carpetPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 27.5),
      carpetMat
    );
    carpetPlane.rotation.x = -Math.PI / 2;
    carpetPlane.position.set(BOARD_CENTER_X, -0.47, 0);
    carpetPlane.receiveShadow = true;
    scene.add(carpetPlane);

    // Soft Radial Shadow Texture (shared by checkers & dice contact shadows)
    const cabinetShadowCanvas = document.createElement('canvas');
    cabinetShadowCanvas.width = 256;
    cabinetShadowCanvas.height = 256;
    const csCtx = cabinetShadowCanvas.getContext('2d')!;
    const csGrad = csCtx.createRadialGradient(128, 128, 42, 128, 128, 126);
    csGrad.addColorStop(0, 'rgba(0,0,0,0.88)');
    csGrad.addColorStop(0.65, 'rgba(0,0,0,0.52)');
    csGrad.addColorStop(1, 'rgba(0,0,0,0)');
    csCtx.fillStyle = csGrad;
    csCtx.fillRect(0, 0, 256, 256);
    const cabinetShadowTex = new THREE.CanvasTexture(cabinetShadowCanvas);
    loadedTextures.push(cabinetShadowTex);

    // Feathered Soft Rounded-Rect Contact Shadow beneath Heavy Walnut Cabinet (zero hard edges!)
    const softCabinetShadowTex = createSoftRoundedShadowTexture();
    loadedTextures.push(softCabinetShadowTex);

    const cabinetShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(21.4, 15.2),
      new THREE.MeshBasicMaterial({
        map: softCabinetShadowTex,
        transparent: true,
        opacity: 0.84,
        depthWrite: false,
      })
    );
    cabinetShadow.rotation.x = -Math.PI / 2;
    cabinetShadow.position.set(BOARD_CENTER_X + 0.34, -0.452, 0.38);
    scene.add(cabinetShadow);

    // 6. MULTI-PART 3D HAND-RUBBED IRANIAN WALNUT BURL CABINET
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    // Under-base solid wooden slab
    const outerLeftX = LEFT_START_X - WALL_THICK; // -7.84
    const outerRightX = TRAY_CENTER_X + 0.72 + WALL_THICK; // +9.64
    const totalW = outerRightX - outerLeftX; // 17.48
    const totalCenterX = (outerLeftX + outerRightX) / 2; // +0.90
    const totalD = (HALF_INNER_Z + WALL_THICK) * 2; // 11.66

    const baseSlab = new THREE.Mesh(
      new RoundedBoxGeometry(totalW, 0.46, totalD, 4, 0.08),
      walnutWallMat
    );
    baseSlab.position.set(totalCenterX, -0.24, 0);
    baseSlab.castShadow = true;
    baseSlab.receiveShadow = true;
    boardGroup.add(baseSlab);

    // TWO Book-Matched Recessed Walnut & Persepolis Lotus Cavity Floors (Left Half & Right Half!)
    const leftFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(QUAD_W + 0.08, HALF_INNER_Z * 2),
      floorMat
    );
    leftFloor.rotation.x = -Math.PI / 2;
    leftFloor.position.set(LEFT_START_X + QUAD_W / 2, 0.0, 0);
    leftFloor.receiveShadow = true;
    boardGroup.add(leftFloor);

    const rightFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(QUAD_W + 0.08, HALF_INNER_Z * 2),
      floorMat
    );
    rightFloor.rotation.x = -Math.PI / 2;
    rightFloor.position.set(RIGHT_START_X + QUAD_W / 2, 0.0, 0);
    rightFloor.receiveShadow = true;
    boardGroup.add(rightFloor);

    // Recessed Bear-Off Trough Floor (deeper oiled dark walnut cavity)
    const trayFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, HALF_INNER_Z * 2),
      trayFloorMat
    );
    trayFloor.rotation.x = -Math.PI / 2;
    trayFloor.position.set(TRAY_CENTER_X, -0.025, 0);
    trayFloor.receiveShadow = true;
    boardGroup.add(trayFloor);

    // BAKED RECESSED INNER-WALL AMBIENT OCCLUSION STRIPS (gives unmistakable 3D deep wooden box depth!)
    const wallAoTex = createWallAoStripTexture(0.68);
    loadedTextures.push(wallAoTex);
    const wallAoMat = new THREE.MeshBasicMaterial({
      map: wallAoTex,
      transparent: true,
      depthWrite: false,
    });
    const addInnerAoStrip = (
      len: number,
      depth: number,
      x: number,
      z: number,
      rotY: number
    ) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, depth), wallAoMat);
      m.rotation.order = 'YXZ';
      m.rotation.x = -Math.PI / 2;
      m.rotation.y = rotY;
      m.position.set(x, 0.008, z);
      boardGroup.add(m);
    };
    const aoW = 0.68;
    // Left half inner wall shadows (top, bottom, outer-left, bar-left)
    const leftCenterX = LEFT_START_X + QUAD_W / 2;
    addInnerAoStrip(QUAD_W, aoW, leftCenterX, -HALF_INNER_Z + aoW / 2, 0);
    addInnerAoStrip(QUAD_W, aoW, leftCenterX, HALF_INNER_Z - aoW / 2, Math.PI);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, LEFT_START_X + aoW / 2, 0, Math.PI / 2);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, -BAR_W / 2 - aoW / 2, 0, -Math.PI / 2);
    // Right half inner wall shadows (top, bottom, bar-right, tray-divider-left)
    const rightCenterX = RIGHT_START_X + QUAD_W / 2;
    addInnerAoStrip(QUAD_W, aoW, rightCenterX, -HALF_INNER_Z + aoW / 2, 0);
    addInnerAoStrip(QUAD_W, aoW, rightCenterX, HALF_INNER_Z - aoW / 2, Math.PI);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, BAR_W / 2 + aoW / 2, 0, Math.PI / 2);
    addInnerAoStrip(HALF_INNER_Z * 2, aoW, RIGHT_START_X + QUAD_W - aoW / 2, 0, -Math.PI / 2);

    // 4 Thick Double-Stepped 3D Beveled Walnut Outer Cabinet Walls
    const wallY = WALL_H / 2 - 0.06;
    const addWall = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      radius = 0.09
    ) => {
      const mesh = new THREE.Mesh(
        new RoundedBoxGeometry(w, h, d, 4, radius),
        walnutWallMat
      );
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      boardGroup.add(mesh);
    };

    // Top, Bottom, Left, Right Outer Solid Walnut Walls
    addWall(totalW, WALL_H, WALL_THICK, totalCenterX, wallY, -(HALF_INNER_Z + WALL_THICK / 2));
    addWall(totalW, WALL_H, WALL_THICK, totalCenterX, wallY, HALF_INNER_Z + WALL_THICK / 2);
    addWall(WALL_THICK, WALL_H, totalD, outerLeftX + WALL_THICK / 2, wallY, 0);
    addWall(WALL_THICK, WALL_H, totalD, outerRightX - WALL_THICK / 2, wallY, 0);

    // Stepped Inner Walnut Molding Ledge along all 4 interior faces (authentic handmade cabinet profile!)
    const playfieldW = QUAD_W * 2 + BAR_W;
    const lipH = 0.24;
    const lipThick = 0.14;
    addWall(playfieldW + 0.16, lipH, lipThick, 0, WALL_H - 0.19, -(HALF_INNER_Z + 0.02), 0.03);
    addWall(playfieldW + 0.16, lipH, lipThick, 0, WALL_H - 0.19, HALF_INNER_Z + 0.02, 0.03);

    // Inner Divider Wall between Home Board & Bear-Off Tray
    addWall(0.46, WALL_H - 0.06, HALF_INNER_Z * 2 + 0.1, TRAY_WALL_X, wallY - 0.03, 0, 0.07);

    // Center Bear-off Tray Divider Shelf (for Doubling Cube pedestal)
    addWall(1.48, 0.34, 1.56, TRAY_CENTER_X, 0.14, 0, 0.05);

    // Raised 3D Central Walnut Bar with Subtle Center Folding Seam Groove!
    addWall(BAR_W, WALL_H - 0.04, HALF_INNER_Z * 2 + 0.08, 0, wallY - 0.02, 0, 0.08);
    const foldSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.03, HALF_INNER_Z * 2 + 0.02),
      darkBrassMat
    );
    foldSeam.position.set(0, WALL_H - 0.068, 0);
    boardGroup.add(foldSeam);

    // Subtle Hairline Inlaid Antique-Bronze Khatam Bead on Walnut Rim (refined, NOT garish yellow!)
    const trimY = WALL_H - 0.068;
    const addTrim = (w: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.024, d), brassMat);
      m.position.set(x, trimY, z);
      boardGroup.add(m);
    };
    addTrim(totalW - 0.44, 0.028, totalCenterX, -(HALF_INNER_Z + 0.14));
    addTrim(totalW - 0.44, 0.028, totalCenterX, HALF_INNER_Z + 0.14);
    addTrim(0.028, totalD - 0.44, LEFT_START_X - 0.14, 0);
    addTrim(0.028, totalD - 0.44, outerRightX - WALL_THICK + 0.14, 0);

    // 4 Slim Hammered Antique-Bronze L-Bracket Corner Wraps (flush & authentic — no blocky yellow cubes!)
    const cornerSpecs: Array<{ x: number; z: number; sx: number; sz: number }> = [
      { x: outerLeftX + 0.02, z: -(HALF_INNER_Z + WALL_THICK) + 0.02, sx: 1, sz: 1 },
      { x: outerRightX - 0.02, z: -(HALF_INNER_Z + WALL_THICK) + 0.02, sx: -1, sz: 1 },
      { x: outerLeftX + 0.02, z: HALF_INNER_Z + WALL_THICK - 0.02, sx: 1, sz: -1 },
      { x: outerRightX - 0.02, z: HALF_INNER_Z + WALL_THICK - 0.02, sx: -1, sz: -1 },
    ];
    for (const c of cornerSpecs) {
      const wrap = new THREE.Group();
      const armA = new THREE.Mesh(
        new RoundedBoxGeometry(0.68, 0.06, 0.16, 2, 0.015),
        brassMat
      );
      armA.position.set(c.x + c.sx * 0.34, WALL_H - 0.06, c.z + c.sz * 0.08);
      wrap.add(armA);

      const armB = new THREE.Mesh(
        new RoundedBoxGeometry(0.16, 0.06, 0.68, 2, 0.015),
        brassMat
      );
      armB.position.set(c.x + c.sx * 0.08, WALL_H - 0.06, c.z + c.sz * 0.34);
      wrap.add(armB);

      // Side vertical wrap trim
      const sideVert = new THREE.Mesh(
        new RoundedBoxGeometry(0.07, WALL_H * 0.72, 0.07, 2, 0.015),
        brassMat
      );
      sideVert.position.set(c.x, wallY + 0.05, c.z);
      wrap.add(sideVert);

      boardGroup.add(wrap);
    }

    // 2 Multi-Part 3D Hammered Antique-Bronze Hinges on Central Walnut Bar
    for (const hz of [-3.65, 3.65]) {
      const hingeGroup = new THREE.Group();
      hingeGroup.position.set(0, WALL_H - 0.068, hz);

      const plate = new THREE.Mesh(
        new RoundedBoxGeometry(0.58, 0.055, 1.14, 2, 0.014),
        brassMat
      );
      plate.castShadow = true;
      hingeGroup.add(plate);

      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 1.2, 16),
        brassMat
      );
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.042, 0);
      hingeGroup.add(barrel);

      for (const sx of [-0.18, 0.18]) {
        for (const sz of [-0.35, 0.35]) {
          const screw = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 0.028, 12),
            darkBrassMat
          );
          screw.position.set(sx, 0.032, sz);
          hingeGroup.add(screw);
        }
      }
      boardGroup.add(hingeGroup);
    }

    // 7. 24 TRUE 3D WOOD-GRAIN MARQUETRY TRIANGLES (Normalized UVs + Real Grain Bump/Roughness!)
    const triW = COL_W * 0.94;
    const triLen = 4.35;
    const triShape = new THREE.Shape();
    triShape.moveTo(-triW / 2, 0);
    triShape.lineTo(triW / 2, 0);
    triShape.lineTo(0, triLen);
    triShape.closePath();

    const triGeo = new THREE.ExtrudeGeometry(triShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    // Normalize UVs cleanly onto [0..0.38] x [0..0.95] so real wood veneer fibers run naturally lengthwise!
    const posAttr = triGeo.attributes.position;
    const uvAttr = triGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      const px = posAttr.getX(i);
      const py = posAttr.getY(i);
      const u = ((px + triW / 2) / triW) * 0.36 + 0.32;
      const v = Math.max(0, Math.min(1, py / triLen));
      uvAttr.setXY(i, u, v);
    }
    uvAttr.needsUpdate = true;
    triGeo.rotateX(Math.PI / 2);

    const triBorderPointsTop = [
      new THREE.Vector3(-triW / 2, 0.025, 0),
      new THREE.Vector3(0, 0.025, triLen),
      new THREE.Vector3(triW / 2, 0.025, 0),
    ];
    const triBorderGeo = new THREE.BufferGeometry().setFromPoints(
      triBorderPointsTop
    );
    const triGoldLineMat = new THREE.LineBasicMaterial({
      color: 0x9c7238,
      transparent: true,
      opacity: 0.55,
    });

    // Helper: compute world X & Z for any visual slot (top/bottom, 0..11 left-to-right)
    const getColumnX = (colIndex0to11: number) => {
      if (colIndex0to11 < 6) {
        return LEFT_START_X + COL_W * (colIndex0to11 + 0.5);
      }
      return RIGHT_START_X + COL_W * (colIndex0to11 - 6 + 0.5);
    };

    for (let col = 0; col < 12; col++) {
      const x = getColumnX(col);
      // Top row triangle (pointing +Z from -HALF_INNER_Z)
      const isDarkTop = col % 2 === 1;
      const topTri = new THREE.Mesh(
        triGeo,
        isDarkTop ? darkPointMat : lightPointMat
      );
      topTri.position.set(x, 0.015, -HALF_INNER_Z);
      topTri.receiveShadow = true;
      boardGroup.add(topTri);

      const topLine = new THREE.Line(triBorderGeo, triGoldLineMat);
      topLine.position.set(x, 0.004, -HALF_INNER_Z);
      boardGroup.add(topLine);

      // Bottom row triangle (pointing -Z from +HALF_INNER_Z)
      const isDarkBot = col % 2 === 0;
      const botTri = new THREE.Mesh(
        triGeo,
        isDarkBot ? darkPointMat : lightPointMat
      );
      botTri.rotation.y = Math.PI;
      botTri.position.set(x, 0.015, HALF_INNER_Z);
      botTri.receiveShadow = true;
      boardGroup.add(botTri);

      const botLine = new THREE.Line(triBorderGeo, triGoldLineMat);
      botLine.rotation.y = Math.PI;
      botLine.position.set(x, 0.004, HALF_INNER_Z);
      boardGroup.add(botLine);
    }

    // 8. Point Number Labels Etched on Top & Bottom Walnut Rails
    const numberLabelsGroup = new THREE.Group();
    boardGroup.add(numberLabelsGroup);
    let lastNumberKey = '';

    const rebuildPointNumbers = (perspective: PlayerColor, lang: Lang) => {
      const key = `${perspective}-${lang}`;
      if (key === lastNumberKey) return;
      lastNumberKey = key;
      while (numberLabelsGroup.children.length > 0) {
        const ch = numberLabelsGroup.children.pop() as THREE.Mesh;
        (ch.material as THREE.MeshBasicMaterial).map?.dispose();
        (ch.material as THREE.MeshBasicMaterial).dispose();
        ch.geometry.dispose();
      }
      const topNums =
        perspective === 'white'
          ? [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
          : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      const botNums =
        perspective === 'white'
          ? [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
          : [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

      const planeGeo = new THREE.PlaneGeometry(0.68, 0.44);
      const yNum = WALL_H - 0.052;
      for (let i = 0; i < 12; i++) {
        const x = getColumnX(i);
        const topTex = createBadgeTexture(
          formatNum(topNums[i], lang),
          'transparent',
          '#EDD29F',
          undefined,
          96
        );
        topTex.anisotropy = maxAniso;
        const topMesh = new THREE.Mesh(
          planeGeo.clone(),
          new THREE.MeshBasicMaterial({ map: topTex, transparent: true })
        );
        topMesh.rotation.x = -Math.PI / 2;
        topMesh.position.set(x, yNum, -(HALF_INNER_Z + WALL_THICK * 0.56));
        numberLabelsGroup.add(topMesh);

        const botTex = createBadgeTexture(
          formatNum(botNums[i], lang),
          'transparent',
          '#EDD29F',
          undefined,
          96
        );
        botTex.anisotropy = maxAniso;
        const botMesh = new THREE.Mesh(
          planeGeo.clone(),
          new THREE.MeshBasicMaterial({ map: botTex, transparent: true })
        );
        botMesh.rotation.x = -Math.PI / 2;
        botMesh.position.set(x, yNum, HALF_INNER_Z + WALL_THICK * 0.56);
        numberLabelsGroup.add(botMesh);
      }
    };

    // 9. 3D CARVED ANTIQUE-BRONZE DOUBLING CUBE
    const cubeGroup = new THREE.Group();
    const cubeBody = new THREE.Mesh(
      new RoundedBoxGeometry(0.86, 0.86, 0.86, 6, 0.14),
      brassMat
    );
    cubeBody.castShadow = true;
    cubeBody.receiveShadow = true;
    cubeGroup.add(cubeBody);

    const cubeFaceTex = createBadgeTexture('۶۴', '#241409', '#F6DDA2', '#B88B43', 128);
    const cubeFaceMat = new THREE.MeshBasicMaterial({ map: cubeFaceTex });
    const cubeTopLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.62),
      cubeFaceMat
    );
    cubeTopLabel.rotation.x = -Math.PI / 2;
    cubeTopLabel.position.y = 0.435;
    cubeGroup.add(cubeTopLabel);
    cubeGroup.position.set(TRAY_CENTER_X, 0.74, 0);
    boardGroup.add(cubeGroup);
    let lastCubeLabelKey = '';

    // 10. 30 TRUE 3D LATHE-TURNED CHECKERS WITH DERIVED CARVED RELIEF PBR MAPS
    const checkerLatheGeo = createCheckerLatheGeometry();
    const checkerTopGeo = new THREE.CircleGeometry(CHECKER_R - 0.032, 36);
    checkerTopGeo.rotateX(-Math.PI / 2);

    const ivoryRimMat = new THREE.MeshPhysicalMaterial({
      color: 0xe3cca6,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.58,
      clearcoatRoughness: 0.16,
    });
    const ebonyRimMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b2213,
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.52,
      clearcoatRoughness: 0.2,
    });

    const checkerShadowGeo = new THREE.CircleGeometry(CHECKER_R * 1.15, 24);
    checkerShadowGeo.rotateX(-Math.PI / 2);
    const checkerShadowMat = new THREE.MeshBasicMaterial({
      map: cabinetShadowTex,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });

    const haloRingGeo = new THREE.RingGeometry(CHECKER_R * 1.02, CHECKER_R * 1.17, 32);
    haloRingGeo.rotateX(-Math.PI / 2);

    const checkersByColor: Record<PlayerColor, CheckerAnimState[]> = {
      white: [],
      black: [],
    };

    for (const color of ['white', 'black'] as PlayerColor[]) {
      for (let i = 0; i < 15; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(
          checkerLatheGeo,
          color === 'white' ? ivoryRimMat : ebonyRimMat
        );
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);

        const top = new THREE.Mesh(
          checkerTopGeo,
          color === 'white' ? ivoryTopMat : ebonyTopMat
        );
        top.position.y = CHECKER_H + 0.002;
        top.receiveShadow = true;
        g.add(top);

        const sh = new THREE.Mesh(checkerShadowGeo, checkerShadowMat);
        sh.position.set(0.06, 0.004, 0.07);
        g.add(sh);

        const halo = new THREE.Mesh(
          haloRingGeo,
          new THREE.MeshBasicMaterial({
            color: 0xfbbf24,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        halo.position.y = CHECKER_H + 0.014;
        halo.name = 'halo';
        g.add(halo);

        boardGroup.add(g);
        checkersByColor[color].push({
          mesh: g,
          color,
          startPos: new THREE.Vector3(0, 0.02, 0),
          targetPos: new THREE.Vector3(0, 0.02, 0),
          currentPos: new THREE.Vector3(0, 0.02, 0),
          animT: 1,
          inTray: false,
          targetRotX: 0,
          lifted: false,
          movableGlow: false,
        });
      }
    }

    // 11. 3D DESTINATION TARGET BEACONS (Glowing 3D Rings + Floating Pip Badges)
    const beaconsGroup = new THREE.Group();
    boardGroup.add(beaconsGroup);
    const beaconRingGeo = new THREE.TorusGeometry(0.42, 0.055, 12, 32);
    beaconRingGeo.rotateX(Math.PI / 2);

    // 12. MUSEUM-GRADE LUXURY ROUNDED PERSIAN IVORY/BONE 3D DICE (Concave NormalMap Pips!)
    const dieBodyGeo = new RoundedBoxGeometry(
      DIE_SIZE,
      DIE_SIZE,
      DIE_SIZE,
      8,
      DIE_SIZE * 0.13
    );
    const dieFaceGeo = new THREE.PlaneGeometry(DIE_SIZE * 0.74, DIE_SIZE * 0.74);
    const luxuryDiePbr = createLuxuryDiePbrSet(maxAniso);
    loadedTextures.push(...luxuryDiePbr.textures);

    const dieShadowGeo = new THREE.PlaneGeometry(DIE_SIZE * 1.62, DIE_SIZE * 1.62);
    dieShadowGeo.rotateX(-Math.PI / 2);

    const dicePool: DiePhysicsState[] = [];
    for (let i = 0; i < 4; i++) {
      const group = createLuxuryDie3D(dieBodyGeo, dieFaceGeo, luxuryDiePbr);
      group.visible = false;
      boardGroup.add(group);

      const shadow = new THREE.Mesh(
        dieShadowGeo,
        new THREE.MeshBasicMaterial({
          map: cabinetShadowTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      shadow.visible = false;
      shadow.position.y = 0.022;
      boardGroup.add(shadow);

      dicePool.push({
        group,
        shadow,
        pos: new THREE.Vector3(3.5 + i * 0.9, DIE_HALF + 0.02, 0),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        targetQuat: new THREE.Quaternion(),
        finalX: 3.5 + i * 0.9,
        finalZ: 0,
        rolling: false,
        elapsed: 0,
        duration: 0.92,
        bounces: 0,
        visible: false,
        used: false,
      });
    }

    // Golden Dust / Impact Sparkles emitted when 3D dice bounce on the walnut wood!
    const MAX_SPARKS = 80;
    const sparkPositions = new Float32Array(MAX_SPARKS * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(sparkPositions, 3)
    );
    const sparkMat = new THREE.PointsMaterial({
      color: 0xfcd34d,
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.frustumCulled = false;
    boardGroup.add(sparkPoints);
    const sparks: SparkParticle[] = [];

    const emitBounceSparks = (x: number, y: number, z: number, count: number) => {
      for (let i = 0; i < count; i++) {
        if (sparks.length >= MAX_SPARKS) sparks.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.9 + Math.random() * 2.4;
        sparks.push({
          pos: new THREE.Vector3(x, y + 0.08, z),
          vel: new THREE.Vector3(
            Math.cos(angle) * speed,
            1.4 + Math.random() * 2.2,
            Math.sin(angle) * speed
          ),
          life: 0,
          maxLife: 0.36 + Math.random() * 0.25,
        });
      }
    };

    // 13. INVISIBLE LAYER-1 RAYCAST HITBOXES (24 points, 2 bars, 2 bear-off trays, roll zone)
    const hitboxes: THREE.Object3D[] = [];
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const pointHitboxes: Array<{
      mesh: THREE.Mesh;
      col: number;
      isTop: boolean;
    }> = [];

    for (let col = 0; col < 12; col++) {
      const x = getColumnX(col);
      for (const isTop of [true, false]) {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(COL_W * 0.98, 0.9, HALF_INNER_Z * 0.96),
          hitboxMat
        );
        box.position.set(x, 0.35, isTop ? -HALF_INNER_Z * 0.5 : HALF_INNER_Z * 0.5);
        box.layers.set(1);
        box.userData = { hitType: 'point', col, isTop };
        boardGroup.add(box);
        hitboxes.push(box);
        pointHitboxes.push({ mesh: box, col, isTop });
      }
    }

    // Bar hitboxes (top & bottom)
    for (const isTop of [true, false]) {
      const barBox = new THREE.Mesh(
        new THREE.BoxGeometry(BAR_W * 1.15, 1.2, HALF_INNER_Z * 0.9),
        hitboxMat
      );
      barBox.position.set(0, 0.65, isTop ? -HALF_INNER_Z * 0.45 : HALF_INNER_Z * 0.45);
      barBox.layers.set(1);
      barBox.userData = { hitType: 'bar', isTop };
      boardGroup.add(barBox);
      hitboxes.push(barBox);
    }

    // Bear-off Tray hitboxes (top & bottom)
    for (const isTop of [true, false]) {
      const trayBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.1, HALF_INNER_Z * 0.88),
        hitboxMat
      );
      trayBox.position.set(
        TRAY_CENTER_X,
        0.5,
        isTop ? -HALF_INNER_Z * 0.56 : HALF_INNER_Z * 0.56
      );
      trayBox.layers.set(1);
      trayBox.userData = { hitType: 'bearoff', isTop };
      boardGroup.add(trayBox);
      hitboxes.push(trayBox);
    }

    // Roll-ready dice zone hitbox (active ONLY when phase === 'rolling')
    const rollZoneBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.4, 2.2),
      hitboxMat
    );
    rollZoneBox.position.set(3.9, 0.65, 0);
    rollZoneBox.layers.set(1);
    rollZoneBox.userData = { hitType: 'roll' };
    boardGroup.add(rollZoneBox);
    hitboxes.push(rollZoneBox);

    // Helper mapping point index (1..24) <-> visual slot
    const getPointWorldAnchor = (
      pointIdx: number,
      perspective: PlayerColor
    ): { x: number; isTop: boolean } => {
      const topArr =
        perspective === 'white'
          ? [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
          : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      const botArr =
        perspective === 'white'
          ? [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
          : [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

      const topIdx = topArr.indexOf(pointIdx);
      if (topIdx !== -1) return { x: getColumnX(topIdx), isTop: true };
      const botIdx = botArr.indexOf(pointIdx);
      return { x: getColumnX(Math.max(0, botIdx)), isTop: false };
    };

    const visualSlotToPoint = (
      col: number,
      isTop: boolean,
      perspective: PlayerColor
    ): number => {
      const topArr =
        perspective === 'white'
          ? [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
          : [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      const botArr =
        perspective === 'white'
          ? [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
          : [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
      return isTop ? topArr[col] : botArr[col];
    };

    // 14. SYNCHRONIZE 3D SCENE FROM REACT MATCH STATE
    let firstSync = true;
    const syncScene = (launchDiceRoll = false) => {
      const p = propsRef.current;
      const {
        match,
        perspective,
        theme,
        lang,
        canInteract,
        legalMoves,
        combinedTargets,
        selectedFrom,
      } = p;

      // Update theme materials cleanly
      if (theme === 'emerald') {
        floorMat.map = null;
        floorMat.color.setHex(0x0f4d37);
        floorMat.needsUpdate = true;
      } else if (theme === 'marble') {
        floorMat.map = null;
        floorMat.color.setHex(0x232b36);
        floorMat.needsUpdate = true;
      } else {
        floorMat.map = walnutInlayTex;
        floorMat.color.setHex(0xb78b5f);
        floorMat.needsUpdate = true;
      }

      rebuildPointNumbers(perspective, lang);

      const topColor: PlayerColor = perspective === 'white' ? 'black' : 'white';
      const bottomColor: PlayerColor = perspective;

      // Update Doubling Cube position & label
      const cubeText = formatNum(match.cubeValue === 1 ? 64 : match.cubeValue, lang);
      const cubeKey = `${cubeText}-${match.cubeOwner ?? 'center'}`;
      if (cubeKey !== lastCubeLabelKey) {
        lastCubeLabelKey = cubeKey;
        const newTex = createBadgeTexture(
          cubeText,
          match.cubeOwner ? '#D99126' : '#241409',
          match.cubeOwner ? '#1A0D04' : '#FDE68A',
          '#F3D283',
          128
        );
        newTex.anisotropy = maxAniso;
        cubeFaceMat.map?.dispose();
        cubeFaceMat.map = newTex;
        cubeFaceMat.needsUpdate = true;
      }
      cubeGroup.position.z =
        match.cubeOwner === topColor
          ? -0.22
          : match.cubeOwner === bottomColor
            ? 0.22
            : 0;

      // Movable sources set
      const movableFromSet = new Set<number>();
      if (canInteract && match.phase === 'moving') {
        for (const m of legalMoves) movableFromSet.add(m.from);
      }

      // Compute exact 3D target positions for all 15 white & 15 black checkers
      const assignColor = (color: PlayerColor) => {
        const pool = checkersByColor[color];
        const slots: Array<{
          x: number;
          y: number;
          z: number;
          inTray: boolean;
          lifted: boolean;
          movable: boolean;
        }> = [];

        // 1. Points 1..24
        for (let pt = 1; pt <= 24; pt++) {
          const val = match.points[pt];
          const count = color === 'white' ? (val > 0 ? val : 0) : val < 0 ? -val : 0;
          if (count === 0) continue;

          const { x, isTop } = getPointWorldAnchor(pt, perspective);
          const dir = isTop ? 1 : -1;
          const baseZ = isTop ? -(HALF_INNER_Z - CHECKER_R - 0.14) : HALF_INNER_Z - CHECKER_R - 0.14;
          const stepZ = 0.87;

          for (let idx = 0; idx < count; idx++) {
            const tier = Math.floor(idx / 5);
            const posInTier = idx % 5;
            const z = baseZ + dir * (posInTier * stepZ + tier * 0.18);
            const y = 0.025 + tier * (CHECKER_H * 0.98);
            const isTopmost = idx === count - 1;
            slots.push({
              x,
              y,
              z,
              inTray: false,
              lifted: isTopmost && selectedFrom === pt,
              movable: isTopmost && movableFromSet.has(pt),
            });
          }
        }

        // 2. Bar checkers (sitting proudly atop the raised walnut bar!)
        const barCount = match.bar[color];
        const isTopSide = color === topColor;
        const barIdx = barIndexOf(color);
        for (let idx = 0; idx < barCount; idx++) {
          const z = (isTopSide ? -1.4 : 1.4) + (isTopSide ? -idx * 0.72 : idx * 0.72);
          const y = WALL_H - 0.04 + Math.floor(idx / 3) * CHECKER_H;
          const isTopmost = idx === barCount - 1;
          slots.push({
            x: 0,
            y,
            z,
            inTray: false,
            lifted: isTopmost && selectedFrom === barIdx,
            movable: isTopmost && movableFromSet.has(barIdx),
          });
        }

        // 3. Borne-off checkers stacked neatly on edge inside right wooden trough!
        const offCount = match.borneOff[color];
        for (let idx = 0; idx < offCount; idx++) {
          const dir = isTopSide ? 1 : -1;
          const startZ = isTopSide ? -(HALF_INNER_Z - 0.25) : HALF_INNER_Z - 0.25;
          slots.push({
            x: TRAY_CENTER_X,
            y: CHECKER_R - 0.02,
            z: startZ + dir * idx * (CHECKER_H * 1.08),
            inTray: true,
            lifted: false,
            movable: false,
          });
        }

        // Match slots cleanly to pool items (minimizing visual jumps)
        for (let i = 0; i < 15; i++) {
          const ch = pool[i];
          const sl = slots[i];
          if (!sl) {
            ch.mesh.visible = false;
            continue;
          }
          ch.mesh.visible = true;
          ch.lifted = sl.lifted;
          ch.movableGlow = sl.movable;
          ch.inTray = sl.inTray;
          ch.targetRotX = sl.inTray ? Math.PI / 2 : 0;

          const liftExtra = sl.lifted ? 0.34 : 0;
          const nextY = sl.y + liftExtra;

          if (firstSync) {
            ch.startPos.set(sl.x, nextY, sl.z);
            ch.targetPos.set(sl.x, nextY, sl.z);
            ch.currentPos.set(sl.x, nextY, sl.z);
            ch.animT = 1;
            ch.mesh.position.copy(ch.currentPos);
            ch.mesh.rotation.x = ch.targetRotX;
          } else {
            const dist = Math.hypot(
              ch.targetPos.x - sl.x,
              ch.targetPos.z - sl.z
            );
            if (dist > 0.08) {
              ch.startPos.copy(ch.currentPos);
              ch.targetPos.set(sl.x, nextY, sl.z);
              ch.animT = 0;
            } else {
              ch.targetPos.set(sl.x, nextY, sl.z);
            }
          }
        }
      };

      assignColor('white');
      assignColor('black');

      // Rebuild 3D Destination Target Beacons
      while (beaconsGroup.children.length > 0) {
        const obj = beaconsGroup.children.pop()!;
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
            const mat = child.material as THREE.Material & { map?: THREE.Texture };
            mat.map?.dispose();
            mat.dispose();
          }
        });
      }

      if (canInteract && match.phase === 'moving') {
        combinedTargets.forEach((chain, targetIdx) => {
          let bx = 0;
          let bz = 0;
          let by = 0.07;

          if (targetIdx === offIndexOf('white') || targetIdx === offIndexOf('black')) {
            const isTopTarget = targetIdx === offIndexOf(topColor);
            bx = TRAY_CENTER_X;
            bz = isTopTarget ? -2.9 : 2.9;
            by = 0.25;
          } else if (targetIdx >= 1 && targetIdx <= 24) {
            const { x, isTop } = getPointWorldAnchor(targetIdx, perspective);
            const rawCount = Math.abs(match.points[targetIdx]);
            const dir = isTop ? 1 : -1;
            const baseZ = isTop
              ? -(HALF_INNER_Z - CHECKER_R - 0.14)
              : HALF_INNER_Z - CHECKER_R - 0.14;
            const posIdx = Math.min(rawCount, 4);
            bx = x;
            bz = baseZ + dir * posIdx * 0.87;
            by = 0.09 + (rawCount > 0 ? CHECKER_H : 0);
          } else {
            return;
          }

          const ringMat = new THREE.MeshBasicMaterial({
            color: chain.hitsAny ? 0xef4444 : 0xfbbf24,
            transparent: true,
            opacity: 0.92,
          });
          const ring = new THREE.Mesh(beaconRingGeo, ringMat);
          ring.position.set(bx, by, bz);
          ring.userData.pulseBeacon = true;
          beaconsGroup.add(ring);

          // Crisp floating pip count / hit badge
          const label = chain.hitsAny ? '✕' : formatNum(chain.totalPips, lang);
          const badgeTex = createBadgeTexture(
            label,
            chain.hitsAny ? '#DC2626' : '#F59E0B',
            chain.hitsAny ? '#FFFFFF' : '#1E0E04',
            '#FEF3C7',
            96
          );
          const sprite = new THREE.Sprite(
            new THREE.SpriteMaterial({ map: badgeTex, depthTest: false })
          );
          sprite.scale.set(0.68, 0.68, 1);
          sprite.position.set(bx, by + 0.52, bz);
          sprite.renderOrder = 20;
          beaconsGroup.add(sprite);
        });
      }

      // Sync 3D Physical Dice State & Launch Physics Throw when rolling!
      const canRollNow =
        canInteract &&
        match.phase === 'rolling' &&
        match.rolledTurnId !== match.turnId;

      if (match.dice) {
        const [d1, d2] = match.dice;
        const isDoubles = d1 === d2;
        const rem = [...match.remainingDice];
        const items: Array<{ value: number; used: boolean }> = isDoubles
          ? [0, 1, 2, 3].map((idx) => ({
              value: d1,
              used: idx < 4 - rem.length,
            }))
          : [d1, d2].map((val) => {
              const idx = rem.indexOf(val);
              if (idx !== -1) {
                rem.splice(idx, 1);
                return { value: val, used: false };
              }
              return { value: val, used: true };
            });

        const onRightHalf = match.turn === bottomColor;
        const baseX = onRightHalf ? 3.85 : -3.85;
        const count = items.length;

        for (let i = 0; i < 4; i++) {
          const die = dicePool[i];
          if (i >= count) {
            die.visible = false;
            die.group.visible = false;
            die.shadow.visible = false;
            continue;
          }
          const info = items[i];
          die.visible = true;
          die.used = info.used;
          die.group.visible = true;
          die.shadow.visible = true;

          // Swap luxury die body + all 6 concave-pip face materials cleanly for used vs active dice
          setLuxuryDieUsedState(die.group, info.used, luxuryDiePbr);

          const spread = count === 4 ? 1.04 : 1.24;
          const fx = baseX + (i - (count - 1) / 2) * spread;
          const fz = (i % 2 === 0 ? -0.24 : 0.26) + (onRightHalf ? 0.14 : -0.14);
          die.finalX = fx;
          die.finalZ = fz;

          if (launchDiceRoll && !firstSync) {
            const yaw = (Math.random() - 0.5) * 0.72;
            die.targetQuat.copy(quaternionForDieFace(info.value, yaw));
            // Launch naturally from outer wooden rail inward across the recessed walnut cavity!
            const launchFromX = onRightHalf ? 6.55 : -6.55;
            const launchFromZ = onRightHalf ? 3.1 : -3.1;
            die.pos.set(
              launchFromX + (Math.random() - 0.5) * 0.55,
              2.4 + i * 0.42,
              launchFromZ + (i - 0.5) * 0.9
            );
            die.duration = 0.88 + i * 0.08;
            die.elapsed = 0;
            die.bounces = 0;
            die.rolling = true;
            die.vel.set(
              (fx - die.pos.x) / die.duration,
              2.5 + Math.random() * 1.2,
              (fz - die.pos.z) / die.duration
            );
            die.angVel.set(
              (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 7),
              (Math.random() > 0.5 ? 1 : -1) * (11 + Math.random() * 6),
              (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 7)
            );
            die.group.position.copy(die.pos);
            die.group.scale.setScalar(1);
          } else if (!die.rolling) {
            const yaw = i % 2 === 0 ? -0.16 : 0.22;
            die.targetQuat.copy(quaternionForDieFace(info.value, yaw));
            die.pos.set(fx, DIE_HALF + 0.018, fz);
            die.group.position.copy(die.pos);
            die.group.quaternion.copy(die.targetQuat);
            die.group.scale.setScalar(info.used ? 0.86 : 1.0);
            die.shadow.position.set(fx + 0.09, 0.022, fz + 0.11);
            die.shadow.scale.setScalar(info.used ? 0.82 : 1.0);
          }
        }
      } else if (canRollNow) {
        // Resting ready-to-roll luxury bone dice sitting subtly on right half ready for tap!
        const readyVals = [6, 5];
        for (let i = 0; i < 4; i++) {
          const die = dicePool[i];
          if (i < 2) {
            die.visible = true;
            die.rolling = false;
            die.used = false;
            die.group.visible = true;
            die.shadow.visible = true;
            setLuxuryDieUsedState(die.group, false, luxuryDiePbr);
            const fx = 3.25 + i * 1.18;
            const fz = i === 0 ? -0.2 : 0.24;
            die.pos.set(fx, DIE_HALF + 0.032, fz);
            die.targetQuat.copy(
              quaternionForDieFace(readyVals[i], i === 0 ? -0.24 : 0.28)
            );
            die.group.position.copy(die.pos);
            die.group.quaternion.copy(die.targetQuat);
            die.group.scale.setScalar(1.03);
            die.shadow.position.set(fx + 0.09, 0.022, fz + 0.11);
          } else {
            die.visible = false;
            die.group.visible = false;
            die.shadow.visible = false;
          }
        }
      } else {
        for (const die of dicePool) {
          die.visible = false;
          die.group.visible = false;
          die.shadow.visible = false;
        }
      }

      firstSync = false;
    };

    syncSceneRef.current = syncScene;
    syncScene(false);

    // 15. RESPONSIVE CAMERA AUTO-FRAMING (Desktop + Mobile Landscape + Mobile Portrait)
    const desiredCamPos = new THREE.Vector3();
    const desiredCamTarget = new THREE.Vector3();

    const updateViewportAndCamera = (snap = false) => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      // Compute exact distance so entire 17.8 x 11.8 3D walnut cabinet fills viewport cleanly!
      const isTopView = propsRef.current.cameraPreset === 'top';
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);

      const boardSpanX = 18.2;
      const boardSpanZ = isTopView ? 12.1 : 12.9;

      const distForH = (boardSpanZ / 2) / Math.tan(vFovRad / 2);
      const distForW = (boardSpanX / 2) / Math.tan(hFovRad / 2);
      const baseDist = Math.max(distForH, distForW) * (aspect < 1 ? 1.03 : 1.04);

      if (isTopView) {
        desiredCamPos.set(BOARD_CENTER_X, baseDist * 0.99, baseDist * 0.11);
        desiredCamTarget.set(BOARD_CENTER_X, 0, 0.05);
      } else {
        // Authentic 3D seated player perspective — clearly showcases recessed walls, 3D edges & dice height!
        const pitchRad = aspect < 1 ? 0.30 : 0.38;
        desiredCamPos.set(
          BOARD_CENTER_X,
          baseDist * Math.cos(pitchRad),
          baseDist * Math.sin(pitchRad) + 0.45
        );
        desiredCamTarget.set(BOARD_CENTER_X, -0.15, 0.18);
      }

      if (snap) {
        camPosCurrent.copy(desiredCamPos);
        camTargetCurrent.copy(desiredCamTarget);
        camera.position.copy(camPosCurrent);
        camera.lookAt(camTargetCurrent);
      }
    };

    updateViewportAndCamera(true);
    const resizeObs = new ResizeObserver(() => updateViewportAndCamera(false));
    resizeObs.observe(container);

    // 16. UNIFIED POINTER / TOUCH RAYCASTING (Layer 1 Proxy Hitboxes)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos: { x: number; y: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const moveDist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      pointerDownPos = null;
      if (moveDist > 18) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(hitboxes, false);
      if (hits.length === 0) return;

      const p = propsRef.current;
      const topColor: PlayerColor = p.perspective === 'white' ? 'black' : 'white';
      const bottomColor: PlayerColor = p.perspective;
      const canRollNow =
        p.canInteract &&
        p.match.phase === 'rolling' &&
        p.match.rolledTurnId !== p.match.turnId;

      for (const hit of hits) {
        const ud = hit.object.userData;
        if (ud.hitType === 'roll') {
          if (canRollNow) {
            p.onRollClick();
            return;
          }
          continue; // Pass through to points underneath if not rolling
        }
        if (ud.hitType === 'point') {
          const pt = visualSlotToPoint(ud.col, ud.isTop, p.perspective);
          p.onSelectPoint(pt);
          return;
        }
        if (ud.hitType === 'bar') {
          const barColor = ud.isTop ? topColor : bottomColor;
          p.onSelectBar(barColor);
          return;
        }
        if (ud.hitType === 'bearoff') {
          const offColor = ud.isTop ? topColor : bottomColor;
          p.onSelectBearOff(offColor);
          return;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 17. CONTINUOUS 3D PHYSICS & ANIMATION LOOP (Software-WebGL paced via afterDraw)
    let frameId = 0;
    let disposed = false;
    const startMs = performance.now();
    let lastMs = startMs;
    sceneReadyForTexRedraw = true;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 65);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;

      // Smoothly damp camera toward preset
      updateViewportAndCamera(false);
      const dampLambda = isSoftwareGl ? 18 : 7.5;
      camPosCurrent.x = THREE.MathUtils.damp(camPosCurrent.x, desiredCamPos.x, dampLambda, dt);
      camPosCurrent.y = THREE.MathUtils.damp(camPosCurrent.y, desiredCamPos.y, dampLambda, dt);
      camPosCurrent.z = THREE.MathUtils.damp(camPosCurrent.z, desiredCamPos.z, dampLambda, dt);
      camTargetCurrent.x = THREE.MathUtils.damp(camTargetCurrent.x, desiredCamTarget.x, dampLambda, dt);
      camTargetCurrent.y = THREE.MathUtils.damp(camTargetCurrent.y, desiredCamTarget.y, dampLambda, dt);
      camTargetCurrent.z = THREE.MathUtils.damp(camTargetCurrent.z, desiredCamTarget.z, dampLambda, dt);
      camera.position.copy(camPosCurrent);
      camera.lookAt(camTargetCurrent);

      // Animate 3D Checkers (smooth parabolic 3D arc + gentle lift hover)
      for (const color of ['white', 'black'] as PlayerColor[]) {
        for (const ch of checkersByColor[color]) {
          if (!ch.mesh.visible) continue;
          if (ch.animT < 1) {
            ch.animT = Math.min(1, ch.animT + dt * 4.2);
            const ease = 1 - Math.pow(1 - ch.animT, 3);
            ch.currentPos.lerpVectors(ch.startPos, ch.targetPos, ease);
            const arcHeight = Math.sin(ch.animT * Math.PI) * 1.25;
            ch.mesh.position.set(
              ch.currentPos.x,
              ch.currentPos.y + arcHeight,
              ch.currentPos.z
            );
          } else {
            ch.currentPos.x = THREE.MathUtils.damp(ch.currentPos.x, ch.targetPos.x, 14, dt);
            ch.currentPos.y = THREE.MathUtils.damp(ch.currentPos.y, ch.targetPos.y, 14, dt);
            ch.currentPos.z = THREE.MathUtils.damp(ch.currentPos.z, ch.targetPos.z, 14, dt);
            const hoverBob = ch.lifted ? Math.sin(elapsed * 5.2) * 0.045 : 0;
            ch.mesh.position.set(
              ch.currentPos.x,
              ch.currentPos.y + hoverBob,
              ch.currentPos.z
            );
          }

          ch.mesh.rotation.x = THREE.MathUtils.damp(
            ch.mesh.rotation.x,
            ch.targetRotX,
            12,
            dt
          );

          // Selection / Movable golden halo ring
          const halo = ch.mesh.getObjectByName('halo') as THREE.Mesh | undefined;
          if (halo) {
            const hm = halo.material as THREE.MeshBasicMaterial;
            if (ch.lifted) {
              hm.opacity = 0.95;
              hm.color.setHex(0xfde047);
            } else if (ch.movableGlow) {
              hm.opacity = 0.45 + Math.sin(elapsed * 4.0) * 0.18;
              hm.color.setHex(0xf59e0b);
            } else {
              hm.opacity = 0;
            }
          }
        }
      }

      // Animate glowing 3D target beacons
      for (const obj of beaconsGroup.children) {
        if (obj.userData.pulseBeacon) {
          const s = 0.92 + Math.sin(elapsed * 5.5) * 0.1;
          obj.scale.set(s, 1, s);
        }
      }

      // Animate 3D PHYSICAL BOUNCING DICE + Golden Landing Sparks!
      const p = propsRef.current;
      const canRollIdle =
        p.canInteract &&
        p.match.phase === 'rolling' &&
        p.match.rolledTurnId !== p.match.turnId &&
        !p.match.dice;

      for (let i = 0; i < dicePool.length; i++) {
        const die = dicePool[i];
        if (!die.visible) continue;

        if (die.rolling) {
          die.elapsed += dt;
          const progress = Math.min(1, die.elapsed / die.duration);

          // Gravity & ballistic motion
          die.vel.y -= 28.0 * dt;
          die.pos.addScaledVector(die.vel, dt);

          // Steer smoothly toward final resting spot in XZ
          die.pos.x = THREE.MathUtils.lerp(die.pos.x, die.finalX, dt * 4.8);
          die.pos.z = THREE.MathUtils.lerp(die.pos.z, die.finalZ, dt * 4.8);

          // Bounce off wooden walnut playfield floor!
          const floorY = DIE_HALF + 0.02;
          if (die.pos.y <= floorY) {
            die.pos.y = floorY;
            if (Math.abs(die.vel.y) > 1.25 && die.bounces < 4) {
              const impactStrength = Math.min(1, Math.abs(die.vel.y) / 9.5);
              die.vel.y = Math.abs(die.vel.y) * 0.46;
              die.angVel.multiplyScalar(0.6);
              die.bounces += 1;
              emitBounceSparks(
                die.pos.x,
                0.04,
                die.pos.z,
                Math.round(6 + impactStrength * 8)
              );
            } else {
              die.vel.y = 0;
              die.vel.x *= 0.78;
              die.vel.z *= 0.78;
            }
          }

          // Rebound inside inner wooden cavity rails
          const minZ = -(HALF_INNER_Z - 0.68);
          const maxZ = HALF_INNER_Z - 0.68;
          if (die.pos.z < minZ) {
            die.pos.z = minZ;
            die.vel.z = Math.abs(die.vel.z) * 0.55;
            soundEngine.playDiceBounce(0.58, true);
          } else if (die.pos.z > maxZ) {
            die.pos.z = maxZ;
            die.vel.z = -Math.abs(die.vel.z) * 0.55;
            soundEngine.playDiceBounce(0.58, true);
          }

          // Prevent dice from ever clipping into each other mid-flight or landing
          for (let j = 0; j < i; j++) {
            const other = dicePool[j];
            if (!other.visible) continue;
            const dx = die.pos.x - other.pos.x;
            const dz = die.pos.z - other.pos.z;
            const dist = Math.hypot(dx, dz);
            const minSep = DIE_SIZE * 1.18;
            if (dist > 0.001 && dist < minSep) {
              const push = (minSep - dist) * 0.5;
              const nx = dx / dist;
              const nz = dz / dist;
              die.pos.x += nx * push;
              die.pos.z += nz * push;
              other.pos.x -= nx * push;
              other.pos.z -= nz * push;
            }
          }

          // Wild 3D tumble during first 66%, then crisp physical slerp onto exact rolled face!
          if (progress < 0.66) {
            _qA.setFromEuler(
              new THREE.Euler(
                die.angVel.x * dt,
                die.angVel.y * dt,
                die.angVel.z * dt
              )
            );
            die.group.quaternion.premultiply(_qA);
          } else {
            const settleAlpha = Math.min(1, dt * 15);
            die.group.quaternion.slerp(die.targetQuat, settleAlpha);
          }

          die.group.position.copy(die.pos);

          // Ground shadow tracks height realistically
          const heightAbove = Math.max(0, die.pos.y - floorY);
          die.shadow.position.set(
            die.pos.x + 0.09 + heightAbove * 0.14,
            0.022,
            die.pos.z + 0.11 + heightAbove * 0.14
          );
          const shScale = Math.max(0.55, 1.0 - heightAbove * 0.12);
          die.shadow.scale.setScalar(shScale);
          (die.shadow.material as THREE.MeshBasicMaterial).opacity =
            Math.max(0.18, 0.72 - heightAbove * 0.14);

          if (progress >= 1 && die.pos.y <= floorY + 0.01) {
            die.rolling = false;
            die.pos.set(die.finalX, floorY, die.finalZ);
            die.group.position.copy(die.pos);
            die.group.quaternion.copy(die.targetQuat);
            die.shadow.position.set(die.finalX + 0.09, 0.022, die.finalZ + 0.11);
            die.shadow.scale.setScalar(1);
            (die.shadow.material as THREE.MeshBasicMaterial).opacity = 0.72;
          }
        } else if (canRollIdle && i < 2) {
          // Gentle inviting hover bob on the resting bone dice when waiting to roll
          const bob = Math.sin(elapsed * 3.8 + i * 1.1) * 0.055;
          die.group.position.y = DIE_HALF + 0.05 + bob;
          _qB.setFromAxisAngle(_yAxis, Math.sin(elapsed * 1.9 + i) * 0.06);
          die.group.quaternion.copy(die.targetQuat).premultiply(_qB);
        }
      }

      // Update golden bounce dust/sparkle particles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.vel.y -= 9.5 * dt;
        sp.pos.addScaledVector(sp.vel, dt);
        if (sp.pos.y < 0.03) sp.pos.y = 0.03;
      }
      const posArr = sparkGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < MAX_SPARKS; i++) {
        if (i < sparks.length) {
          posArr[i * 3] = sparks[i].pos.x;
          posArr[i * 3 + 1] = sparks[i].pos.y;
          posArr[i * 3 + 2] = sparks[i].pos.z;
        } else {
          posArr[i * 3] = 0;
          posArr[i * 3 + 1] = -999;
          posArr[i * 3 + 2] = 0;
        }
      }
      sparkGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    // Clean disposal on unmount
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
          else m?.dispose();
        }
      });
      loadedTextures.forEach((tex) => tex.dispose());
      scene.environment?.dispose();
      renderer.dispose();
    };
  }, []);

  // Trigger lightweight imperative sync whenever match/selection/theme/roll changes
  useEffect(() => {
    const isNewRoll = props.rollTriggerKey !== prevRollTriggerRef.current;
    prevRollTriggerRef.current = props.rollTriggerKey;
    syncSceneRef.current?.(isNewRoll);
  }, [
    props.match,
    props.perspective,
    props.theme,
    props.lang,
    props.canInteract,
    props.legalMoves,
    props.combinedTargets,
    props.selectedFrom,
    props.rollTriggerKey,
  ]);

  return (
    <div
      ref={containerRef}
      data-testid="backgammon-board"
      dir="ltr"
      className="relative w-full h-full overflow-hidden select-none cursor-pointer"
    />
  );
}
```

---

### `src/components/TitleScreen.tsx`
```tsx
import {
  Globe,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';
import { TITLE_BG_IMAGE } from '../game/stickers';
import type { BotDifficulty } from '../game/types';

interface TitleScreenProps {
  lang: Lang;
  t: TranslationDict;
  targetScore: number;
  difficulty: BotDifficulty;
  turnTimeLimit: number;
  muted: boolean;
  pendingRequestsCount: number;
  onChangeLang: (lang: Lang) => void;
  onToggleMute: () => void;
  onChangeTargetScore: (score: number) => void;
  onChangeDifficulty: (diff: BotDifficulty) => void;
  onChangeTurnTimeLimit: (sec: number) => void;
  onStartBot: () => void;
  onOpenFriends: () => void;
  onOpenOnline: () => void;
  onStartLocal: () => void;
}

export function TitleScreen({
  lang,
  t,
  targetScore,
  difficulty,
  turnTimeLimit,
  muted,
  pendingRequestsCount,
  onChangeLang,
  onToggleMute,
  onChangeTargetScore,
  onChangeDifficulty,
  onChangeTurnTimeLimit,
  onStartBot,
  onOpenFriends,
  onOpenOnline,
  onStartLocal,
}: TitleScreenProps) {
  const matchOptions = [1, 3, 5, 7];
  const diffOptions: Array<{ id: BotDifficulty; label: string }> = [
    { id: 'easy', label: t.diffEasy },
    { id: 'medium', label: t.diffMedium },
    { id: 'hard', label: t.diffHard },
  ];
  const timerOptions = [0, 30, 45];

  return (
    <div className="relative w-full h-full min-h-[100dvh] overflow-y-auto overflow-x-hidden flex flex-col justify-between bg-[#081511] text-[#F7F1E5]">
      {/* Illustrated Key-Art Backdrop */}
      <div
        className="fixed inset-0 bg-cover bg-center scale-[1.01]"
        style={{ backgroundImage: `url(${TITLE_BG_IMAGE})` }}
        aria-hidden="true"
      />

      {/* Directional contrast scrim */}
      <div
        className="fixed inset-0"
        style={{
          background:
            lang === 'fa'
              ? 'linear-gradient(255deg, rgba(14,10,7,0.95) 0%, rgba(12,16,14,0.88) 46%, rgba(10,16,14,0.50) 76%, rgba(8,14,12,0.32) 100%)'
              : 'linear-gradient(105deg, rgba(14,10,7,0.95) 0%, rgba(12,16,14,0.88) 46%, rgba(10,16,14,0.50) 76%, rgba(8,14,12,0.32) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 bg-gradient-to-t from-[#0D0A08] via-transparent to-[#0D0A08]/65 sm:hidden"
        aria-hidden="true"
      />

      {/* Top Minimal Utility Controls */}
      <div className="relative z-20 flex items-center justify-end gap-2 px-4 pt-3.5 sm:px-8 sm:pt-6">
        <button
          type="button"
          onClick={() => onChangeLang(lang === 'fa' ? 'en' : 'fa')}
          aria-label={t.languageLabel}
          className="h-10 sm:h-11 px-3.5 rounded-xl bg-[#1A130D]/90 hover:bg-[#261B12] border border-amber-300/35 text-amber-100 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-amber-400" />
          <span>{lang === 'fa' ? 'English' : 'فارسی'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={t.soundEffects}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1A130D]/90 hover:bg-[#261B12] border border-amber-300/35 text-amber-100 flex items-center justify-center transition-colors cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-5 h-5 text-amber-200/60" />
          ) : (
            <Volume2 className="w-5 h-5 text-amber-400" />
          )}
        </button>
      </div>

      {/* Main Content Anchored in Calm Negative Space */}
      <main className="relative z-10 flex-1 flex items-center px-5 sm:px-12 lg:px-16 py-2">
        <div className="w-full max-w-[440px] flex flex-col gap-4 sm:gap-5">
          {/* Persepolis Lotus Emblem + Title Lockup */}
          <div className="flex items-center gap-3.5">
            <svg
              viewBox="0 0 64 64"
              className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="32"
                r="29"
                fill="#1D120B"
                stroke="#EAB308"
                strokeWidth="2.4"
              />
              <g fill="none" stroke="#FDE68A" strokeWidth="1.6" opacity="0.88">
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                  (deg) => (
                    <ellipse
                      key={deg}
                      cx="32"
                      cy="17"
                      rx="3.2"
                      ry="8.5"
                      transform={`rotate(${deg} 32 32)`}
                    />
                  )
                )}
              </g>
              <circle
                cx="32"
                cy="32"
                r="10"
                fill="#7C2D12"
                stroke="#FDE68A"
                strokeWidth="2"
              />
              <circle cx="32" cy="32" r="4" fill="#F59E0B" />
            </svg>

            <div>
              <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-[#FFF8EB] leading-[1.08] drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)]">
                {t.appTitle}
              </h1>
              <p className="text-xs sm:text-base text-amber-200/85 font-medium mt-0.5">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Primary Menu Actions */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onStartBot}
              className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#D99126] hover:bg-[#E5A235] active:scale-[0.985] text-[#1E1006] font-extrabold text-base sm:text-lg shadow-[0_10px_28px_rgba(217,145,38,0.34)] border border-amber-200/70 flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5 shrink-0" />
              <span>{t.playVsBot}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="open-friends-btn"
                onClick={onOpenFriends}
                className="relative min-h-[50px] px-3 py-2.5 rounded-2xl bg-[#1A332A] hover:bg-[#224438] active:scale-[0.985] text-[#F9F3E6] font-bold text-xs sm:text-sm border border-amber-300/45 shadow-[0_8px_22px_rgba(0,0,0,0.42)] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">{t.friendsBtn}</span>
                {pendingRequestsCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-black flex items-center justify-center tabular-nums">
                    {formatNum(pendingRequestsCount, lang)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenOnline}
                className="min-h-[50px] px-3 py-2.5 rounded-2xl bg-[#271B12] hover:bg-[#352418] active:scale-[0.985] text-[#F9F3E6] font-bold text-xs sm:text-sm border border-amber-300/35 shadow-[0_8px_22px_rgba(0,0,0,0.42)] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Users className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">{t.tabQuickRoom}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onStartLocal}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#16100C]/90 hover:bg-[#241A13] active:scale-[0.985] text-amber-100/90 font-semibold text-sm sm:text-base border border-amber-200/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="w-4 h-4 text-amber-300/80 shrink-0" />
              <span>{t.playLocal}</span>
            </button>
          </div>

          {/* Match Length, AI Difficulty & Turn Clock Selectors */}
          <div className="flex flex-col gap-2.5 pt-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-100/80 whitespace-nowrap">
                {t.matchLength}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#140F0B]/95 border border-amber-200/20">
                {matchOptions.map((pts) => (
                  <button
                    key={pts}
                    type="button"
                    onClick={() => onChangeTargetScore(pts)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      targetScore === pts
                        ? 'bg-amber-500 text-[#1E1006]'
                        : 'text-amber-100/75 hover:text-amber-100'
                    }`}
                  >
                    {pts === 1 ? t.singleGame : formatNum(pts, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-100/80 whitespace-nowrap">
                {t.difficulty}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#140F0B]/95 border border-amber-200/20">
                {diffOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeDifficulty(opt.id)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      difficulty === opt.id
                        ? 'bg-emerald-700 text-amber-50 border border-amber-300/35'
                        : 'text-amber-100/75 hover:text-amber-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-100/80 whitespace-nowrap">
                {t.turnTimerLabel}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#140F0B]/95 border border-amber-200/20">
                {timerOptions.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onChangeTurnTimeLimit(sec)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      turnTimeLimit === sec
                        ? 'bg-amber-600 text-[#FFF8EB] border border-amber-300/40'
                        : 'text-amber-100/75 hover:text-amber-100'
                    }`}
                  >
                    {sec === 0 ? t.timerOff : t.timerSec(sec)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Flat Bottom Safe-Margin Control Hint */}
      <footer className="relative z-10 px-5 pb-4 sm:pb-6 text-center sm:text-start sm:px-12 lg:px-16">
        <p className="text-xs text-amber-100/55">{t.footerHint}</p>
      </footer>
    </div>
  );
}
```

---

### `src/components/FriendsModal.tsx`
```tsx
import { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  Dices,
  Link2,
  RefreshCw,
  Send,
  Share2,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  normalizeFriendCode,
  type FriendRecord,
  type IncomingFriendRequest,
  type IncomingGameInvite,
} from '../game/friendsClient';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';

export type SocialTab = 'friends' | 'requests' | 'room';

interface FriendsModalProps {
  lang: Lang;
  t: TranslationDict;
  initialTab: SocialTab;
  myFriendCode: string;
  playerName: string;
  friends: FriendRecord[];
  onlineMap: Record<string, boolean>;
  friendRequests: IncomingFriendRequest[];
  gameInvites: IncomingGameInvite[];
  connectionStatus: 'idle' | 'connecting' | 'connected' | 'disconnected';
  waitingRoomCode: string | null;
  invitedFriendName: string | null;
  errorMessage: string | null;
  initialJoinCode?: string;
  initialAddFriendCode?: string;
  onChangePlayerName: (name: string) => void;
  onAddFriend: (code: string) => Promise<'sent' | 'saved' | 'invalid'>;
  onRemoveFriend: (code: string) => void;
  onRefreshOnline: () => void;
  onInviteFriend: (friend: FriendRecord) => void;
  onAcceptFriendRequest: (req: IncomingFriendRequest) => void;
  onDeclineFriendRequest: (id: string) => void;
  onAcceptGameInvite: (invite: IncomingGameInvite) => void;
  onDeclineGameInvite: (id: string) => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onLeaveWaitingRoom: () => void;
  onClose: () => void;
}

export function FriendsModal({
  lang,
  t,
  initialTab,
  myFriendCode,
  playerName,
  friends,
  onlineMap,
  friendRequests,
  gameInvites,
  connectionStatus,
  waitingRoomCode,
  invitedFriendName,
  errorMessage,
  initialJoinCode,
  initialAddFriendCode,
  onChangePlayerName,
  onAddFriend,
  onRemoveFriend,
  onRefreshOnline,
  onInviteFriend,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  onAcceptGameInvite,
  onDeclineGameInvite,
  onCreateRoom,
  onJoinRoom,
  onLeaveWaitingRoom,
  onClose,
}: FriendsModalProps) {
  const [activeTab, setActiveTab] = useState<SocialTab>(initialTab);
  const [friendCodeInput, setFriendCodeInput] = useState(
    initialAddFriendCode ?? ''
  );
  const [addFeedback, setAddFeedback] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState(initialJoinCode ?? '');
  const [copiedTarget, setCopiedTarget] = useState<
    'mycode' | 'friendlink' | 'roomcode' | 'roomlink' | null
  >(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialAddFriendCode) {
      setFriendCodeInput(initialAddFriendCode);
      setActiveTab('friends');
    }
  }, [initialAddFriendCode]);

  useEffect(() => {
    if (initialJoinCode) {
      setJoinCode(initialJoinCode);
      setActiveTab('room');
    }
  }, [initialJoinCode]);

  const totalRequests = friendRequests.length + gameInvites.length;

  const baseAppUrl = () => {
    const u = new URL(window.location.href);
    u.search = '';
    return u;
  };

  const friendInviteUrl = (() => {
    const u = baseAppUrl();
    u.searchParams.set('add', myFriendCode);
    return u.toString();
  })();

  const roomInviteUrl = waitingRoomCode
    ? (() => {
        const u = baseAppUrl();
        u.searchParams.set('room', waitingRoomCode);
        return u.toString();
      })()
    : '';

  const copyText = async (
    text: string,
    target: 'mycode' | 'friendlink' | 'roomcode' | 'roomlink'
  ) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedTarget(target);
    window.setTimeout(() => setCopiedTarget(null), 1800);
  };

  const handleShareUrl = async (
    title: string,
    text: string,
    url: string,
    fallbackTarget: 'friendlink' | 'roomlink'
  ) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User cancelled share sheet; fall back to copy
      }
    }
    await copyText(url, fallbackTarget);
  };

  const handleSubmitAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeFriendCode(friendCodeInput);
    if (cleaned.length < 6) {
      setAddFeedback(
        lang === 'fa'
          ? 'کد دوستی باید ۶ رقم باشد.'
          : 'Friend code must be 6 digits.'
      );
      return;
    }
    if (cleaned === myFriendCode) {
      setAddFeedback(
        lang === 'fa'
          ? 'این کد دوستی خودتان است!'
          : 'That is your own friend code!'
      );
      return;
    }
    const result = await onAddFriend(cleaned);
    if (result === 'sent') {
      setAddFeedback(t.friendRequestSent);
      setFriendCodeInput('');
    } else if (result === 'saved') {
      setAddFeedback(t.friendAddedDirect);
      setFriendCodeInput('');
    }
    window.setTimeout(() => setAddFeedback(null), 3200);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    onRefreshOnline();
    window.setTimeout(() => setRefreshing(false), 750);
  };

  // Sort online friends to top
  const sortedFriends = [...friends].sort((a, b) => {
    const aOn = onlineMap[a.code] ? 1 : 0;
    const bOn = onlineMap[b.code] ? 1 : 0;
    if (aOn !== bOn) return bOn - aOn;
    return b.addedAt - a.addedAt;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/78"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.friendsTitle}
        data-testid="friends-modal"
        className="w-full max-w-[490px] max-h-[90dvh] rounded-2xl bg-[#1A120C] border border-amber-400/40 shadow-[0_24px_64px_rgba(0,0,0,0.82)] text-[#F7F1E5] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-amber-300/18 bg-[#120C08]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Users className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#FFF8EB] truncate">
              {t.friendsTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-xl bg-white/6 hover:bg-white/12 flex items-center justify-center text-amber-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-[#140D09] border-b border-amber-300/15">
          <button
            type="button"
            onClick={() => setActiveTab('friends')}
            className={`min-h-[38px] px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'friends'
                ? 'bg-amber-500 text-[#1F1006]'
                : 'text-amber-100/80 hover:bg-white/6'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.tabFriends}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`min-h-[38px] px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer relative ${
              activeTab === 'requests'
                ? 'bg-amber-500 text-[#1F1006]'
                : 'text-amber-100/80 hover:bg-white/6'
            }`}
          >
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.tabRequests}</span>
            {totalRequests > 0 && (
              <span
                className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black flex items-center justify-center tabular-nums ${
                  activeTab === 'requests'
                    ? 'bg-[#1F1006] text-amber-300'
                    : 'bg-red-500 text-white'
                }`}
              >
                {formatNum(totalRequests, lang)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('room')}
            className={`min-h-[38px] px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'room'
                ? 'bg-amber-500 text-[#1F1006]'
                : 'text-amber-100/80 hover:bg-white/6'
            }`}
          >
            <Dices className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.tabQuickRoom}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Active Waiting Room Banner (when waiting for invited friend or quick room opponent) */}
          {waitingRoomCode ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#120C08] border border-amber-400/45 p-4 text-center space-y-2">
                <p className="text-xs font-bold text-amber-300">
                  {invitedFriendName
                    ? `${t.inviteSent} (${invitedFriendName})`
                    : t.roomReadyTitle}
                </p>
                <p className="text-[11px] text-amber-100/65">{t.roomCodeLabel}</p>
                <div
                  dir="ltr"
                  data-testid="waiting-room-code"
                  className="text-4xl font-extrabold tracking-[0.28em] text-[#FFF8EB] tabular-nums py-1"
                >
                  {formatNum(waitingRoomCode, lang)}
                </div>
                <p className="text-xs text-emerald-300 font-semibold">
                  {t.waitingOpponent}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => copyText(waitingRoomCode, 'roomcode')}
                  className="min-h-[42px] px-3 rounded-xl bg-[#271C14] hover:bg-[#34261B] border border-amber-300/25 text-amber-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedTarget === 'roomcode' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-amber-300" />
                  )}
                  <span>
                    {copiedTarget === 'roomcode' ? t.copied : t.copyCode}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleShareUrl(
                      t.appTitle,
                      `${t.appTitle} — ${waitingRoomCode}`,
                      roomInviteUrl,
                      'roomlink'
                    )
                  }
                  className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[#072116] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedTarget === 'roomlink' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  <span>
                    {copiedTarget === 'roomlink' ? t.copied : t.copyLink}
                  </span>
                </button>
              </div>

              <p className="text-xs text-amber-100/70 leading-relaxed text-center">
                {t.shareHint}
              </p>

              <button
                type="button"
                onClick={onLeaveWaitingRoom}
                className="w-full min-h-[42px] rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-200/90 text-xs font-bold cursor-pointer"
              >
                {t.leaveRoom}
              </button>
            </div>
          ) : activeTab === 'friends' ? (
            /* ========== TAB 1: FRIENDS LIST & ADD FRIEND ========== */
            <div className="space-y-4">
              {/* Nickname + Permanent 6-Digit Friend Code Card */}
              <div className="rounded-xl bg-[#120C08] border border-amber-300/25 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="social-player-name"
                    className="text-xs font-bold text-amber-200/90 shrink-0"
                  >
                    {t.yourName}
                  </label>
                  <input
                    id="social-player-name"
                    type="text"
                    maxLength={18}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder={t.yourNamePlaceholder}
                    className="w-44 sm:w-52 h-9 px-3 rounded-lg bg-[#1F150E] border border-amber-200/25 text-xs font-bold text-[#FFF8EB] placeholder:text-amber-100/35 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="pt-2.5 border-t border-amber-300/12 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-amber-200/70">
                      {t.myFriendCodeLabel}
                    </div>
                    <div
                      dir="ltr"
                      data-testid="my-friend-code"
                      className="text-xl font-black tracking-[0.2em] text-amber-300 tabular-nums"
                    >
                      {formatNum(myFriendCode, lang)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyText(myFriendCode, 'mycode')}
                      className="h-9 px-2.5 rounded-lg bg-[#271C14] hover:bg-[#35261B] border border-amber-300/25 text-amber-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedTarget === 'mycode' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      <span>
                        {copiedTarget === 'mycode' ? t.copied : t.copyCode}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleShareUrl(
                          t.appTitle,
                          `${t.myFriendCodeLabel}: ${myFriendCode}`,
                          friendInviteUrl,
                          'friendlink'
                        )
                      }
                      className="h-9 px-2.5 rounded-lg bg-[#1B3A2F] hover:bg-[#234B3D] border border-emerald-400/35 text-emerald-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedTarget === 'friendlink' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Link2 className="w-3.5 h-3.5 text-emerald-300" />
                      )}
                      <span>
                        {copiedTarget === 'friendlink'
                          ? t.copied
                          : t.copyFriendLink}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Add Friend Form */}
              <form onSubmit={handleSubmitAddFriend} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    dir="ltr"
                    value={friendCodeInput}
                    onChange={(e) => setFriendCodeInput(e.target.value)}
                    placeholder={t.addFriendPlaceholder}
                    aria-label={t.addFriendPlaceholder}
                    className="flex-1 h-11 px-3.5 rounded-xl bg-[#120C08] border border-amber-200/25 text-sm font-extrabold tracking-[0.12em] text-center text-[#FFF8EB] placeholder:tracking-normal placeholder:font-normal placeholder:text-amber-100/40 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-[#1F1006] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>{t.sendFriendRequest}</span>
                  </button>
                </div>
                {addFeedback && (
                  <p className="text-xs font-bold text-emerald-300 px-1">
                    {addFeedback}
                  </p>
                )}
              </form>

              {/* Friends List Header */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-extrabold text-amber-200/90">
                  {t.tabFriends} ({formatNum(friends.length, lang)})
                </span>
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="h-8 px-2.5 rounded-lg bg-white/6 hover:bg-white/12 border border-amber-200/18 text-[11px] font-bold text-amber-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  />
                  <span>{t.refreshOnline}</span>
                </button>
              </div>

              {/* Saved Friends List */}
              {sortedFriends.length === 0 ? (
                <div className="rounded-xl bg-[#120C08]/80 border border-amber-200/12 p-5 text-center text-xs text-amber-100/65 leading-relaxed">
                  {t.noFriendsYet}
                </div>
              ) : (
                <ul className="space-y-2">
                  {sortedFriends.map((friend) => {
                    const isOnline = Boolean(onlineMap[friend.code]);
                    return (
                      <li
                        key={friend.code}
                        className="rounded-xl bg-[#120C08] border border-amber-300/20 px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              isOnline
                                ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.75)]'
                                : 'bg-stone-500'
                            }`}
                            aria-label={isOnline ? t.friendOnline : t.friendOffline}
                          />
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-extrabold text-[#FFF8EB] truncate">
                              {friend.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-amber-100/65 tabular-nums">
                              <span dir="ltr">
                                #{formatNum(friend.code, lang)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  isOnline
                                    ? 'text-emerald-300 font-bold'
                                    : 'text-stone-400'
                                }
                              >
                                {isOnline ? t.friendOnline : t.friendOffline}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onInviteFriend(friend)}
                            className={`h-9 px-3 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer transition-colors ${
                              isOnline
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-[#072116]'
                                : 'bg-[#2A1E15] hover:bg-[#38271B] border border-amber-300/25 text-amber-200'
                            }`}
                          >
                            <Send className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.inviteToPlay}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFriend(friend.code)}
                            aria-label={`${t.removeFriend} ${friend.name}`}
                            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-red-950/60 border border-amber-200/12 text-amber-200/70 hover:text-red-300 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : activeTab === 'requests' ? (
            /* ========== TAB 2: INCOMING GAME INVITES & FRIEND REQUESTS ========== */
            <div className="space-y-3">
              {totalRequests === 0 ? (
                <div className="rounded-xl bg-[#120C08]/80 border border-amber-200/12 p-6 text-center text-xs text-amber-100/65">
                  {t.noRequestsYet}
                </div>
              ) : (
                <>
                  {gameInvites.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl bg-[#1F170B] border border-amber-400/50 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold text-amber-300">
                            {t.incomingGameInvite}
                          </div>
                          <div className="text-sm font-extrabold text-[#FFF8EB]">
                            {inv.fromName}{' '}
                            <span className="text-xs font-normal text-amber-200/75">
                              ({t.pointsMatch(inv.targetScore)})
                            </span>
                          </div>
                        </div>
                        <Dices className="w-5 h-5 text-amber-400 shrink-0" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onAcceptGameInvite(inv)}
                          className="min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#072116] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t.acceptGameInvite}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeclineGameInvite(inv.id)}
                          className="min-h-[38px] rounded-xl bg-white/8 hover:bg-white/14 text-amber-100/80 font-bold text-xs cursor-pointer"
                        >
                          {t.declineReq}
                        </button>
                      </div>
                    </div>
                  ))}

                  {friendRequests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl bg-[#120C08] border border-amber-300/28 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold text-emerald-300">
                            {t.incomingFriendReq}
                          </div>
                          <div className="text-sm font-extrabold text-[#FFF8EB]">
                            {req.fromName}{' '}
                            <span
                              dir="ltr"
                              className="text-xs font-normal text-amber-200/70"
                            >
                              #{formatNum(req.fromCode, lang)}
                            </span>
                          </div>
                        </div>
                        <UserCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onAcceptFriendRequest(req)}
                          className="min-h-[38px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1006] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t.acceptFriend}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeclineFriendRequest(req.id)}
                          className="min-h-[38px] rounded-xl bg-white/8 hover:bg-white/14 text-amber-100/80 font-bold text-xs cursor-pointer"
                        >
                          {t.declineReq}
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          ) : (
            /* ========== TAB 3: QUICK 4-DIGIT ROOM ========== */
            <div className="space-y-4">
              <div className="rounded-xl bg-[#120C08] border border-amber-300/20 px-3.5 py-2.5 text-xs text-amber-100/80 leading-relaxed">
                {t.onlineP2pNote}
              </div>

              {errorMessage && (
                <div className="rounded-xl bg-red-950/60 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200 font-semibold">
                  {errorMessage}
                </div>
              )}

              <button
                type="button"
                disabled={connectionStatus === 'connecting'}
                onClick={onCreateRoom}
                className="w-full min-h-[48px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#1F1006] font-extrabold text-sm shadow-md cursor-pointer"
              >
                {connectionStatus === 'connecting'
                  ? t.connectingServer
                  : t.createRoom}
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-1 border-t border-amber-200/15" />
                <span className="px-3 text-xs text-amber-200/55">
                  {t.joinRoom}
                </span>
                <div className="flex-1 border-t border-amber-200/15" />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (joinCode.trim().length >= 4) {
                    onJoinRoom(joinCode.trim());
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  dir="ltr"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder={t.roomCodePlaceholder}
                  aria-label={t.roomCodePlaceholder}
                  className="flex-1 h-11 px-3.5 rounded-xl bg-[#120C08] border border-amber-200/25 text-center text-sm font-extrabold tracking-[0.2em] text-[#FFF8EB] placeholder:tracking-normal placeholder:font-normal placeholder:text-amber-100/35 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  disabled={
                    joinCode.trim().length < 4 ||
                    connectionStatus === 'connecting'
                  }
                  className="h-11 px-5 rounded-xl bg-[#1A332A] hover:bg-[#234438] disabled:opacity-45 border border-amber-300/35 text-amber-100 font-bold text-sm cursor-pointer"
                >
                  {t.joinBtn}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

---

### `src/components/GameModals.tsx`
```tsx
import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Globe,
  Home,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';
import type { BoardTheme, MatchState, PlayerColor } from '../game/types';

export function DoubleOfferModal({
  lang,
  t,
  offererName,
  nextCubeValue,
  isWaiting,
  onAccept,
  onDrop,
}: {
  lang: Lang;
  t: TranslationDict;
  offererName: string;
  nextCubeValue: number;
  isWaiting: boolean;
  onAccept: () => void;
  onDrop: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.doubleOfferedTitle}
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#1A120C] border-2 border-amber-400/55 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-6 flex flex-col items-center gap-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 border-2 border-amber-100 text-[#1F1006] font-black text-3xl flex items-center justify-center tabular-nums shadow-lg">
          {formatNum(nextCubeValue, lang)}×
        </div>

        <h2 className="text-xl font-extrabold text-[#FFF8EB]">
          {t.doubleOfferedTitle}
        </h2>
        <p className="text-sm text-amber-100/80 leading-relaxed">
          {isWaiting
            ? t.waitingDoubleResp
            : t.doubleOfferedDesc(offererName, nextCubeValue)}
        </p>

        {!isWaiting && (
          <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onAccept}
              className="min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1006] font-extrabold text-sm cursor-pointer"
            >
              {t.acceptDouble}
            </button>
            <button
              type="button"
              onClick={onDrop}
              className="min-h-[48px] rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-400/40 text-red-100 font-bold text-sm cursor-pointer"
            >
              {t.dropDouble}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function PauseSettingsModal({
  lang,
  t,
  theme,
  muted,
  autoConfirm,
  turnTimeLimit,
  canRestart,
  canResign,
  onChangeTheme,
  onChangeLang,
  onToggleMute,
  onToggleAutoConfirm,
  onChangeTurnTimeLimit,
  onResume,
  onRestart,
  onResign,
  onBackToTitle,
}: {
  lang: Lang;
  t: TranslationDict;
  theme: BoardTheme;
  muted: boolean;
  autoConfirm: boolean;
  turnTimeLimit: number;
  canRestart: boolean;
  canResign: boolean;
  onChangeTheme: (th: BoardTheme) => void;
  onChangeLang: (l: Lang) => void;
  onToggleMute: () => void;
  onToggleAutoConfirm: () => void;
  onChangeTurnTimeLimit: (sec: number) => void;
  onResume: () => void;
  onRestart: () => void;
  onResign: () => void;
  onBackToTitle: () => void;
}) {
  const [showRules, setShowRules] = useState(false);

  const themes: Array<{ id: BoardTheme; label: string; swatch: string }> = [
    { id: 'cyrus', label: t.themeCyrus, swatch: '#9A5B25' },
    { id: 'emerald', label: t.themeEmerald, swatch: '#0F5132' },
    { id: 'marble', label: t.themeMarble, swatch: '#334155' },
  ];

  const timerOptions = [0, 30, 45];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.pauseTitle}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#18110C] border-t-2 sm:border-2 border-amber-400/40 shadow-[0_24px_60px_rgba(0,0,0,0.88)] p-5 sm:p-6 flex flex-col gap-3.5 max-h-[92dvh] overflow-y-auto">
        <div className="w-10 h-1.5 rounded-full bg-amber-200/25 mx-auto sm:hidden" />

        <h2 className="text-lg font-extrabold text-[#FFF8EB]">{t.pauseTitle}</h2>

        {/* Board Theme */}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-amber-100/75">
            {t.boardTheme}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTheme(item.id)}
                className={`min-h-[46px] px-2 py-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                  theme === item.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                    : 'bg-[#0F0A07] border-amber-200/15 text-amber-100/70 hover:text-amber-100'
                }`}
              >
                <span
                  className="w-6 h-3 rounded-full border border-white/30"
                  style={{ backgroundColor: item.swatch }}
                />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Turn Clock Setting */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#0F0A07] border border-amber-200/15">
          <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-50 whitespace-nowrap">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            {t.turnTimerLabel}
          </span>
          <div className="flex items-center gap-1">
            {timerOptions.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onChangeTurnTimeLimit(sec)}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-bold tabular-nums cursor-pointer whitespace-nowrap ${
                  turnTimeLimit === sec
                    ? 'bg-amber-500 text-[#1F1006]'
                    : 'bg-white/5 text-amber-100/70 hover:text-amber-100'
                }`}
              >
                {sec === 0 ? t.timerOff : t.timerSec(sec)}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0F0A07] border border-amber-200/15 flex items-center justify-between text-sm font-semibold text-amber-50 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {muted ? (
                <VolumeX className="w-4 h-4 text-amber-300/60" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-400" />
              )}
              {t.soundEffects}
            </span>
            <span className="text-xs font-bold text-amber-300">
              {muted ? (lang === 'fa' ? 'خاموش' : 'Off') : lang === 'fa' ? 'روشن' : 'On'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoConfirm}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0F0A07] border border-amber-200/15 flex items-center justify-between text-sm font-semibold text-amber-50 cursor-pointer"
          >
            <span>{t.autoConfirm}</span>
            <span className="text-xs font-bold text-amber-300">
              {autoConfirm
                ? lang === 'fa'
                  ? 'فعال'
                  : 'On'
                : lang === 'fa'
                  ? 'دستی'
                  : 'Manual'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeLang(lang === 'fa' ? 'en' : 'fa')}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0F0A07] border border-amber-200/15 flex items-center justify-between text-sm font-semibold text-amber-50 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" />
              {t.languageLabel}
            </span>
            <span className="text-xs font-bold text-amber-300">
              {lang === 'fa' ? 'فارسی' : 'English'}
            </span>
          </button>
        </div>

        {/* Collapsible Rules Quick Guide */}
        <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            className="w-full min-h-[42px] px-3.5 flex items-center justify-between text-xs font-bold text-amber-200 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              {t.rulesTitle}
            </span>
            {showRules ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {showRules && (
            <ul className="px-4 pb-3.5 space-y-1.5 text-xs text-amber-100/80 list-disc list-inside leading-relaxed">
              {t.rulesList.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1006] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>{t.resume}</span>
          </button>

          {canResign && (
            <button
              type="button"
              onClick={onResign}
              className="w-full min-h-[42px] rounded-xl bg-red-950/75 hover:bg-red-900/85 border border-red-400/35 text-red-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              <span>{t.resignHand}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            {canRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[44px] rounded-xl bg-[#241B14] hover:bg-[#31251B] border border-amber-300/20 text-amber-50 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.restartMatch}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToTitle}
              className={`min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                canRestart ? '' : 'col-span-2'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>{t.backToTitle}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OutcomeModal({
  lang,
  t,
  match,
  perspective,
  winnerName,
  opponentPips,
  waitingRematch,
  onPrimaryAction,
  onBackToTitle,
}: {
  lang: Lang;
  t: TranslationDict;
  match: MatchState;
  perspective: PlayerColor;
  winnerName: string;
  opponentPips: number;
  waitingRematch: boolean;
  onPrimaryAction: () => void;
  onBackToTitle: () => void;
}) {
  const result = match.lastRoundResult;
  if (!result) return null;

  const isMatchOver = result.matchOver;
  const userWon = result.winner === perspective;
  const winTypeLabel = result.byResign
    ? t.winByResign
    : result.byDrop
      ? t.winByDrop
      : result.winType === 'backgammon'
        ? t.winBackgammon
        : result.winType === 'gammon'
          ? t.winGammon
          : t.winNormal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isMatchOver ? t.youWonMatch : t.roundWonTitle(winnerName)}
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#18110C] border-2 border-amber-400/55 shadow-[0_24px_64px_rgba(0,0,0,0.88)] p-6 flex flex-col items-center gap-4 text-center">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 ${
            userWon
              ? 'bg-amber-500/20 border-amber-400 text-amber-300'
              : 'bg-white/5 border-amber-200/25 text-amber-200/70'
          }`}
        >
          <Trophy className="w-8 h-8" />
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="font-display text-3xl text-[#FFF8EB]">
            {isMatchOver
              ? userWon
                ? t.youWonMatch
                : t.youLostMatch
              : t.roundWonTitle(winnerName)}
          </h2>
          <p className="text-sm font-bold text-amber-300">{winTypeLabel}</p>
        </div>

        {/* 3 Clean Tabular Stat Tiles */}
        <div className="w-full grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 py-2.5 px-2">
            <div className="text-[10px] text-amber-100/60">{t.pointsEarned}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-300 mt-0.5">
              +{formatNum(result.pointsAwarded, lang)}
            </div>
          </div>
          <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 py-2.5 px-2">
            <div className="text-[10px] text-amber-100/60">{t.matchScore}</div>
            <div className="text-lg font-extrabold tabular-nums text-[#FFF8EB] mt-0.5">
              {formatNum(match.scores.white, lang)} -{' '}
              {formatNum(match.scores.black, lang)}
            </div>
          </div>
          <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 py-2.5 px-2">
            <div className="text-[10px] text-amber-100/60">{t.remainingPips}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-100 mt-0.5">
              {formatNum(opponentPips, lang)}
            </div>
          </div>
        </div>

        <div className="w-full flex flex-col gap-2 pt-1">
          <button
            type="button"
            data-start="true"
            disabled={waitingRematch}
            onClick={onPrimaryAction}
            className="w-full min-h-[50px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#1F1006] font-extrabold text-sm cursor-pointer"
          >
            {waitingRematch
              ? t.rematchRequested
              : isMatchOver
                ? t.playAgain
                : t.nextRound}
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="w-full min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 font-semibold text-sm cursor-pointer"
          >
            {t.backToTitle}
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

### `src/components/ReactionOverlay.tsx`
```tsx
import { getStickerById } from '../game/stickers';
import type { PlayerColor, ReactionPayload } from '../game/types';
import { StickerArt } from './StickerArt';

interface ReactionOverlayProps {
  reactions: ReactionPayload[];
  perspective: PlayerColor;
}

export function ReactionOverlay({
  reactions,
  perspective,
}: ReactionOverlayProps) {
  if (reactions.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between px-4 py-16 sm:py-20"
      aria-live="polite"
    >
      {/* Top Zone (Opponent Reactions) */}
      <div className="flex flex-col items-center gap-2">
        {reactions
          .filter((r) => r.sender !== perspective)
          .map((item) => (
            <ReactionBubble key={item.id} item={item} />
          ))}
      </div>

      {/* Bottom Zone (Self Reactions) */}
      <div className="flex flex-col items-center gap-2">
        {reactions
          .filter((r) => r.sender === perspective)
          .map((item) => (
            <ReactionBubble key={item.id} item={item} />
          ))}
      </div>
    </div>
  );
}

function ReactionBubble({ item }: { item: ReactionPayload }) {
  if (item.kind === 'sticker') {
    const sticker = getStickerById(item.stickerId);
    if (!sticker) return null;
    return (
      <div
        data-testid="active-sticker-popup"
        className="animate-sticker-pop flex flex-col items-center gap-1.5 bg-[#112720]/95 border-2 border-amber-300/70 rounded-3xl p-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.75)]"
      >
        <StickerArt sticker={sticker} className="w-24 h-24 sm:w-28 sm:h-28" />
        <div className="px-3 py-0.5 rounded-lg bg-amber-500 text-[#1F1006] text-xs font-extrabold whitespace-nowrap">
          {item.text}
        </div>
        <span className="text-[10px] font-semibold text-amber-100/75">
          {item.senderName}
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="active-reaction-popup"
      className="animate-float-reaction flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#112720]/95 border border-amber-300/60 shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
    >
      <span className="text-2xl leading-none">{item.emoji}</span>
      <div className="flex flex-col">
        <span className="text-sm font-extrabold text-amber-50 leading-tight">
          {item.text}
        </span>
        <span className="text-[10px] font-medium text-amber-200/70">
          {item.senderName}
        </span>
      </div>
    </div>
  );
}
```

---

### `src/components/StickerArt.tsx`
```tsx
import { useState } from 'react';
import type { StickerItem } from '../game/stickers';

interface StickerArtProps {
  sticker: StickerItem;
  className?: string;
}

export function StickerArt({ sticker, className = 'w-16 h-16' }: StickerArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (sticker.imageSrc && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl border-2 border-amber-300/60 bg-[#F3DFB8] shadow-md ${className}`}
      >
        <img
          src={sticker.imageSrc}
          alt={sticker.caption}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center rounded-2xl border-2 border-amber-300/50 bg-gradient-to-br from-[#F9EDD4] to-[#E9D1A1] shadow-md overflow-hidden ${className}`}
    >
      <CustomStickerSvg art={sticker.svgArt ?? 'khatam_seal'} accent={sticker.accent} />
    </div>
  );
}

function CustomStickerSvg({
  art,
  accent,
}: {
  art: NonNullable<StickerItem['svgArt']>;
  accent: string;
}) {
  switch (art) {
    case 'samovar':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="34" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
          <path d="M27 62h26l-3-7H30l-3 7z" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="40" cy="41" rx="16" ry="17" fill="#F59E0B" stroke="#451A03" strokeWidth="2.5" />
          <ellipse cx="35" cy="36" rx="5" ry="9" fill="#FDE68A" opacity="0.65" />
          <rect x="33" y="18" width="14" height="8" rx="3" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <path d="M24 35c-6 0-7 10 0 11M56 35c6 0 7 10 0 11" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M40 46h12v4h-4" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36 14c0-4 4-4 4-8M44 14c0-4 4-4 4-7" fill="none" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'clap_star':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <polygon
            points="40,7 48,25 68,25 53,38 59,58 40,46 21,58 27,38 12,25 32,25"
            fill="#FBBF24"
            stroke="#78350F"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="37" r="11" fill="#0F766E" stroke="#FEF3C7" strokeWidth="2" />
          <path d="M35 37l3.5 3.5L46 33" fill="none" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'lucky_dice':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <rect x="12" y="24" width="28" height="28" rx="6" fill="#FFFBEB" stroke="#451A03" strokeWidth="2.5" transform="rotate(-10 26 38)" />
          <circle cx="20" cy="32" r="2.6" fill="#B91C1C" />
          <circle cx="32" cy="44" r="2.6" fill="#B91C1C" />
          <circle cx="26" cy="38" r="2.6" fill="#B91C1C" />
          <rect x="38" y="26" width="28" height="28" rx="6" fill="#FEF3C7" stroke="#451A03" strokeWidth="2.5" transform="rotate(12 52 40)" />
          <circle cx="47" cy="35" r="2.5" fill="#1E293B" />
          <circle cx="57" cy="37" r="2.5" fill="#1E293B" />
          <circle cx="45" cy="45" r="2.5" fill="#1E293B" />
          <circle cx="55" cy="47" r="2.5" fill="#1E293B" />
          <path d="M40 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#F59E0B" />
        </svg>
      );
    case 'mars_alarm':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="42" r="28" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M40 16c9 11 16 17 16 28a16 16 0 1 1-32 0c0-11 7-17 16-28z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <path d="M40 29c5 6 8 10 8 16a8 8 0 1 1-16 0c0-6 3-10 8-16z" fill="#FDE047" />
          <text x="40" y="51" textAnchor="middle" fill="#7F1D1D" fontSize="15" fontWeight="900">×2</text>
        </svg>
      );
    case 'thinking_cup':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="40" cy="42" r="19" fill="#FEF08A" stroke="#78350F" strokeWidth="2.5" />
          <circle cx="33" cy="38" r="2.8" fill="#1E293B" />
          <circle cx="47" cy="36" r="2.8" fill="#1E293B" />
          <path d="M30 31l7 2M44 30l7-2" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34 49c4-2 9-2 13 0" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <text x="60" y="26" fontSize="18" fontWeight="900" fill="#0369A1">?</text>
        </svg>
      );
    case 'lets_go':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#DCFCE7" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="18" fill="#15803D" stroke="#FDE68A" strokeWidth="3" />
          <path d="M34 30l18 10-18 10V30z" fill="#FEF3C7" />
        </svg>
      );
    case 'evil_eye':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="31" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="21" fill="#F8FAFC" />
          <circle cx="40" cy="40" r="13" fill="#38BDF8" />
          <circle cx="40" cy="40" r="6.5" fill="#0F172A" />
          <circle cx="36.5" cy="36.5" r="2.5" fill="#FFFFFF" />
        </svg>
      );
    case 'oops_checker':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#FFEDD5" stroke="#C2410C" strokeWidth="2.5" />
          <ellipse cx="40" cy="48" rx="22" ry="12" fill="#9A3412" stroke="#431407" strokeWidth="2.5" />
          <ellipse cx="40" cy="43" rx="22" ry="12" fill="#EA580C" stroke="#431407" strokeWidth="2.5" />
          <path d="M22 26l10 8M58 26l-10 8M40 16v11" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'crown_hero':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="31" fill="#0F3D33" stroke="#D97706" strokeWidth="2.5" />
          <path d="M18 52l5-24 12 11 5-17 5 17 12-11 5 24H18z" fill="#FBBF24" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="18" y="52" width="44" height="7" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="40" cy="44" r="3.5" fill="#0D9488" />
        </svg>
      );
    case 'golden_dice':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="31" fill="#1C1917" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="20" y="20" width="40" height="40" rx="8" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2.5" />
          <circle cx="30" cy="30" r="3.2" fill="#292524" />
          <circle cx="50" cy="30" r="3.2" fill="#292524" />
          <circle cx="30" cy="40" r="3.2" fill="#292524" />
          <circle cx="50" cy="40" r="3.2" fill="#292524" />
          <circle cx="30" cy="50" r="3.2" fill="#292524" />
          <circle cx="50" cy="50" r="3.2" fill="#292524" />
        </svg>
      );
    case 'khatam_seal':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <rect x="18" y="18" width="44" height="44" fill="#0F766E" stroke="#FDE68A" strokeWidth="2.5" />
          <rect x="18" y="18" width="44" height="44" fill="#D97706" stroke="#FEF3C7" strokeWidth="2.5" transform="rotate(45 40 40)" />
          <circle cx="40" cy="40" r="14" fill="#0F3D33" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="6" fill="#FBBF24" />
        </svg>
      );
    case 'destiny_compass':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#2E1065" stroke="#C4B5FD" strokeWidth="2.5" />
          <polygon points="40,12 46,34 68,40 46,46 40,68 34,46 12,40 34,34" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.8" />
          <circle cx="40" cy="40" r="6" fill="#FEF3C7" />
        </svg>
      );
    case 'lion_shield':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <path d="M40 10l24 9v21c0 16-10 25-24 31-14-6-24-15-24-31V19l24-9z" fill="#991B1B" stroke="#FDE68A" strokeWidth="2.5" />
          <path d="M40 20l14 6v13c0 9-6 15-14 19-8-4-14-10-14-19V26l14-6z" fill="#DC2626" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="40" cy="39" r="7" fill="#FDE68A" />
        </svg>
      );
    case 'rose_salute':
    default:
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#FCE7F3" stroke={accent} strokeWidth="2.5" />
          <circle cx="40" cy="36" r="14" fill="#E11D48" stroke="#881337" strokeWidth="2" />
          <circle cx="40" cy="36" r="7" fill="#FB7185" />
          <path d="M40 50v14M40 56c-6 0-10-3-12-7M40 58c6 0 10-3 12-7" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}
```

---

### `src/components/StickerDrawer.tsx`
```tsx
import { useState } from 'react';
import { X } from 'lucide-react';
import type { TranslationDict } from '../game/i18n';
import {
  QUICK_REACTIONS,
  STICKERS,
  STICKER_PACKS,
  type StickerPack,
} from '../game/stickers';
import { StickerArt } from './StickerArt';

interface StickerDrawerProps {
  t: TranslationDict;
  onSendQuick: (emoji: string, label: string) => void;
  onSendSticker: (stickerId: string, caption: string) => void;
  onClose: () => void;
}

export function StickerDrawer({
  t,
  onSendQuick,
  onSendSticker,
  onClose,
}: StickerDrawerProps) {
  const [activePack, setActivePack] = useState<StickerPack['id']>('teahouse');
  const packStickers = STICKERS.filter((s) => s.packId === activePack);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.reactionsTitle}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#10251F] border-t-2 sm:border-2 border-amber-400/35 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-4 sm:p-5 flex flex-col gap-3.5 max-h-[82dvh]"
      >
        <div className="w-10 h-1.5 rounded-full bg-amber-200/25 mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#FFF8EB]">
            {t.reactionsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-amber-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Instant Quick Reactions Row */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-amber-200/70">
            {t.quickReactions}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_REACTIONS.map((item) => {
              const label = t.quickLabels[item.id] ?? item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSendQuick(item.emoji, label);
                    onClose();
                  }}
                  className="min-h-[46px] px-2.5 py-2 rounded-xl bg-[#0A1A15] hover:bg-[#16362B] active:scale-95 border border-amber-200/15 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span className="text-base leading-none shrink-0">{item.emoji}</span>
                  <span className="text-xs font-bold text-amber-100 whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Sticker Pack Selector Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#091612] border border-amber-200/15">
          {STICKER_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              onClick={() => setActivePack(pack.id)}
              className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePack === pack.id
                  ? 'bg-amber-500 text-[#1F1006]'
                  : 'text-amber-100/75 hover:text-amber-100'
              }`}
            >
              {t.packTitles[pack.id] ?? pack.title}
            </button>
          ))}
        </div>

        {/* 6 Stickers in Active Pack */}
        <div className="grid grid-cols-3 gap-2.5 overflow-y-auto pb-1">
          {packStickers.map((sticker) => {
            const caption = t.stickerCaptions[sticker.id] ?? sticker.caption;
            return (
              <button
                key={sticker.id}
                type="button"
                onClick={() => {
                  onSendSticker(sticker.id, caption);
                  onClose();
                }}
                className="p-2 rounded-2xl bg-[#0A1A15] hover:bg-[#17392E] active:scale-95 border border-amber-300/20 flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <StickerArt sticker={sticker} className="w-16 h-16 sm:w-20 sm:h-20" />
                <span className="text-[11px] font-bold text-amber-50 text-center leading-tight">
                  {caption}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
```

---

### `src/components/RotatePromptOverlay.tsx`
```tsx
import { Maximize2, Smartphone } from 'lucide-react';
import type { TranslationDict } from '../game/i18n';

interface RotatePromptOverlayProps {
  t: TranslationDict;
  onEnterFullscreenLandscape: () => void;
  onDismiss: () => void;
}

export function RotatePromptOverlay({
  t,
  onEnterFullscreenLandscape,
  onDismiss,
}: RotatePromptOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090C11]/92 backdrop-blur-md p-5"
      role="dialog"
      aria-modal="true"
      aria-label={t.rotateTitle}
    >
      <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#1E140E] to-[#110C09] border-2 border-amber-400/50 shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-6 flex flex-col items-center gap-4 text-center">
        {/* Animated Rotating Phone Illustration with Persepolis Gold Glow */}
        <div className="relative w-20 h-20 rounded-2xl bg-amber-500/12 border border-amber-400/35 flex items-center justify-center">
          <div className="animate-[spin_3.2s_ease-in-out_infinite] [animation-direction:alternate]">
            <Smartphone className="w-10 h-10 text-amber-300" />
          </div>
          <svg
            viewBox="0 0 64 64"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-60"
            aria-hidden="true"
          >
            <path
              d="M49 17 A21 21 0 0 1 51 43"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <polygon points="51,45 46,39 55,40" fill="#FBBF24" />
          </svg>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-2xl text-[#FFF8EB]">
            {t.rotateTitle}
          </h2>
          <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
            {t.rotateDesc}
          </p>
        </div>

        <div className="w-full flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={onEnterFullscreenLandscape}
            className="w-full min-h-[50px] px-4 rounded-xl bg-gradient-to-r from-[#D99126] via-[#EAB308] to-[#C87D1C] hover:brightness-110 active:scale-[0.98] text-[#1D1005] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(217,145,38,0.35)] cursor-pointer"
          >
            <Maximize2 className="w-4 h-4 shrink-0" />
            <span>{t.rotateFullscreenCta}</span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="w-full min-h-[44px] px-4 rounded-xl bg-white/8 hover:bg-white/14 border border-amber-200/20 text-amber-100/85 font-semibold text-xs sm:text-sm cursor-pointer"
          >
            {t.continuePortrait}
          </button>
        </div>
      </div>
    </div>
  );
}
```
