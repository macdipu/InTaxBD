// Videos added by hand. They show first in the gallery, before the ones fetched from Facebook.
// Use the full address of a public video, for example https://www.facebook.com/intaxbd/videos/1234567890/
// or https://www.facebook.com/reel/1234567890/ (short "share" links do not play inside the site).
export interface ManualVideo {
  url: string;
  title: string;
  titleBn?: string;
  /** True for tall phone videos and reels. */
  portrait?: boolean;
}

export const MANUAL_VIDEOS: ManualVideo[] = [
  // { url: 'https://www.facebook.com/reel/1234567890/', title: 'How to file your return', titleBn: 'রিটার্ন যেভাবে জমা দেবেন', portrait: true },
];

// Details for videos on the Facebook page, by video id (the number in the video's address). All optional:
// a video without an entry uses its Facebook caption. `short` is the label under the round covers in the hero.
// `pin` puts a video first. `promo` puts it last, so videos that answer a question come before ones about us.
interface VideoInfo { en: string; bn: string; short: [en: string, bn: string]; pin?: boolean; promo?: boolean }
const VIDEO_INFO: Record<string, VideoInfo> = {
  '1179179301364364': { en: 'Tax already cut from your salary? You may not be done yet', bn: 'বেতন থেকে ট্যাক্স কেটে রেখেছে? ভাবছেন, কাজ শেষ?', short: ['Salary tax', 'বেতনের কর'] },
  '1165767389690276': { en: 'Have an FDR? Check if too much tax is being cut', bn: 'এফডিআর আছে? মুনাফা থেকে বেশি ট্যাক্স কাটছে না তো?', short: ['FDR tax', 'এফডিআর'] },
  '1183179274071114': { en: 'Our services: returns, e-TIN, rebate planning, tax and VAT advice', bn: 'আমাদের সেবা: রিটার্ন, e-TIN, রেয়াত পরিকল্পনা, ট্যাক্স ও ভ্যাট পরামর্শ', short: ['Services', 'সেবা'], promo: true },
  '1926025185489489': { en: 'Returns, e-TIN and tax planning, done by InTaxBD', bn: 'রিটার্ন, ই-টিআইএন, কর পরিকল্পনা: করে দেবে InTaxBD', short: ['What we do', 'আমরা যা করি'], promo: true },
  '2354033208513949': { en: 'InTaxBD prepares and files your return', bn: 'রিটার্ন প্রস্তুত ও দাখিল, InTaxBD করে দেবে', short: ['We file it', 'রিটার্ন দাখিল'], promo: true },
  '1750625893090302': { en: 'What can get stuck without a PSR', bn: 'পিএসআর ছাড়া আটকে যেতে পারে', short: ['PSR rules', 'পিএসআর'] },
  '1630147731712519': { en: 'Tax, VAT or compliance worries? InTaxBD has the answer', bn: 'আয়কর, ভ্যাট, কমপ্লায়েন্স নিয়ে ঝামেলা? সমাধান আছে InTaxBD-তে', short: ['Tax worries', 'সমাধান'], promo: true },
  '2393520917851318': { en: 'Income tax, VAT, compliance: feels like a hassle?', bn: 'আয়কর, ভ্যাট, কমপ্লায়েন্স: ঝামেলা মনে হচ্ছে?', short: ['VAT help', 'ভ্যাট'], promo: true },
  '1847035313248434': { en: 'Extra tax, by when you file your return', bn: 'রিটার্ন দাখিলের সময় অনুযায়ী অতিরিক্ত কর', short: ['Late filing', 'দেরিতে জমা'], pin: true },
  '29474488182206329': { en: 'Hiding income or assets in your return? Be careful', bn: 'রিটার্নে আয় বা সম্পদের তথ্য গোপন করছেন? সাবধান!', short: ['Hidden income', 'তথ্য গোপন'] },
};

export const videoTitle = (v: { id?: string; title: string; titleBn?: string }, lang: 'en' | 'bn'): string =>
  (lang === 'bn' && v.titleBn) || VIDEO_INFO[v.id ?? '']?.[lang] || v.title;

export const videoLabel = (v: { id?: string; title: string; titleBn?: string }, lang: 'en' | 'bn'): string =>
  VIDEO_INFO[v.id ?? '']?.short[lang === 'bn' ? 1 : 0] ?? videoTitle(v, lang);

const rank = (id = '') => (VIDEO_INFO[id]?.pin ? 0 : VIDEO_INFO[id]?.promo ? 2 : 1);
/** Pinned first, then helpful videos (newest first), then promotional ones. */
export const orderVideos = <V extends { id?: string }>(list: V[]): V[] => [...list].sort((a, b) => rank(a.id) - rank(b.id));
