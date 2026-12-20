// مولّد وقت البناء من الشيت (sizecards.mjs) — متعدّلوش بإيدك
// كروت الأحجام: صورة لكل حجم، مفتاحها "<id>:<رقم الحجم>"
import sz_preworkout_11_0_824f0f2d from './photos/preworkout-11-size0-824f0f2d.webp';
import sz_preworkout_11_0_824f0f2ds from './photos/preworkout-11-size0-824f0f2d-s.webp';
import sz_preworkout_11_1_c77d8aeb from './photos/preworkout-11-size1-c77d8aeb.webp';
import sz_preworkout_11_1_c77d8aebs from './photos/preworkout-11-size1-c77d8aeb-s.webp';
import sz_protein_6_0_f7798074 from './photos/protein-6-size0-f7798074.webp';
import sz_protein_6_0_f7798074s from './photos/protein-6-size0-f7798074-s.webp';
import sz_protein_6_1_e6c5c967 from './photos/protein-6-size1-e6c5c967.webp';
import sz_protein_6_1_e6c5c967s from './photos/protein-6-size1-e6c5c967-s.webp';

export const SHEET_SIZE_PHOTO: Record<string, { big: string; small: string }> = {
  "preworkout-11:0": { big: sz_preworkout_11_0_824f0f2d, small: sz_preworkout_11_0_824f0f2ds },
  "preworkout-11:1": { big: sz_preworkout_11_1_c77d8aeb, small: sz_preworkout_11_1_c77d8aebs },
  "protein-6:0": { big: sz_protein_6_0_f7798074, small: sz_protein_6_0_f7798074s },
  "protein-6:1": { big: sz_protein_6_1_e6c5c967, small: sz_protein_6_1_e6c5c967s },
};
