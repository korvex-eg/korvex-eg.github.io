// مولّد وقت البناء من الشيت (sizecards.mjs) — متعدّلوش بإيدك
// كروت الأحجام: صورة لكل حجم، مفتاحها "<id>:<رقم الحجم>"
import sz_protein_6_0_f7798074 from './photos/protein-6-size0-f7798074.webp';
import sz_protein_6_0_f7798074s from './photos/protein-6-size0-f7798074-s.webp';
import sz_protein_6_1_e6c5c967 from './photos/protein-6-size1-e6c5c967.webp';
import sz_protein_6_1_e6c5c967s from './photos/protein-6-size1-e6c5c967-s.webp';

export const SHEET_SIZE_PHOTO: Record<string, { big: string; small: string }> = {
  "protein-6:0": { big: sz_protein_6_0_f7798074, small: sz_protein_6_0_f7798074s },
  "protein-6:1": { big: sz_protein_6_1_e6c5c967, small: sz_protein_6_1_e6c5c967s },
};
