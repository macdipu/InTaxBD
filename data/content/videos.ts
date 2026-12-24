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

// Titles for videos posted on Facebook without a caption, by video id (the number in the video's address).
// A caption written on Facebook is used when there is no entry here.
const VIDEO_TITLES: Record<string, { en: string; bn: string }> = {
  '1179179301364364': { en: 'Tax already cut from your salary? You may not be done yet', bn: 'বেতন থেকে ট্যাক্স কেটে রেখেছে? ভাবছেন, কাজ শেষ?' },
  '1165767389690276': { en: 'Have an FDR? Check if too much tax is being cut', bn: 'এফডিআর আছে? মুনাফা থেকে বেশি ট্যাক্স কাটছে না তো?' },
  '1183179274071114': { en: 'Our services: returns, e-TIN, rebate planning, tax and VAT advice', bn: 'আমাদের সেবা: রিটার্ন, e-TIN, রেয়াত পরিকল্পনা, ট্যাক্স ও ভ্যাট পরামর্শ' },
  '1926025185489489': { en: 'Returns, e-TIN and tax planning, done by InTaxBD', bn: 'রিটার্ন, ই-টিআইএন, কর পরিকল্পনা: করে দেবে InTaxBD' },
  '2354033208513949': { en: 'InTaxBD prepares and files your return', bn: 'রিটার্ন প্রস্তুত ও দাখিল, InTaxBD করে দেবে' },
  '1750625893090302': { en: 'What can get stuck without a PSR', bn: 'পিএসআর ছাড়া আটকে যেতে পারে' },
  '1630147731712519': { en: 'Tax, VAT or compliance worries? InTaxBD has the answer', bn: 'আয়কর, ভ্যাট, কমপ্লায়েন্স নিয়ে ঝামেলা? সমাধান আছে InTaxBD-তে' },
  '2393520917851318': { en: 'Income tax, VAT, compliance: feels like a hassle?', bn: 'আয়কর, ভ্যাট, কমপ্লায়েন্স: ঝামেলা মনে হচ্ছে?' },
  '1847035313248434': { en: 'Extra tax, by when you file your return', bn: 'রিটার্ন দাখিলের সময় অনুযায়ী অতিরিক্ত কর' },
  '29474488182206329': { en: 'Hiding income or assets in your return? Be careful', bn: 'রিটার্নে আয় বা সম্পদের তথ্য গোপন করছেন? সাবধান!' },
};

export const videoTitle = (v: { id?: string; title: string; titleBn?: string }, lang: 'en' | 'bn'): string =>
  (lang === 'bn' && v.titleBn) || VIDEO_TITLES[v.id ?? '']?.[lang] || v.title;
