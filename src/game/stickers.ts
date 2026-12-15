import titleKhatamBg from '../assets/images/title_khatam_bg_1797277951139.webp';
import iranianWalnutBurl from '../assets/images/iranian_walnut_burl_1797299464745.webp';
import walnutInlayFloor from '../assets/images/walnut_inlay_floor_1797299480806.webp';
import persianSilkCarpet from '../assets/images/persian_silk_carpet_1797299592359.webp';
import checkerIvoryReal from '../assets/images/checker_ivory_real_1797297527839.webp';
import checkerEbonyReal from '../assets/images/checker_ebony_real_1797297526626.webp';
import veneerMahoganyGrain from '../assets/images/veneer_mahogany_grain_1797297546487.webp';
import veneerMapleIvory from '../assets/images/veneer_maple_ivory_1797297547229.webp';
import stickerChay from '../assets/images/sticker_chay_1797277953529.webp';
import stickerDiceKing from '../assets/images/sticker_dice_king_1797277953004.webp';
import stickerTeaMaster from '../assets/images/sticker_tea_master_1797277953918.webp';
import stickerShockedCat from '../assets/images/sticker_shocked_cat_1797277955805.webp';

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
export const WALNUT_WOOD_IMAGE = iranianWalnutBurl;
export const IRANIAN_WALNUT_BURL_IMG = iranianWalnutBurl;
export const WALNUT_INLAY_FLOOR_IMG = walnutInlayFloor;
export const PERSIAN_SILK_CARPET_IMG = persianSilkCarpet;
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
