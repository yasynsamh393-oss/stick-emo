import type { StickOutfitType } from '../types/stickman.ts';

export type ExtraOutfitType = Exclude<
  StickOutfitType,
  | 'none'
  | 'tshirt'
  | 'hoodie'
  | 'suit'
  | 'labcoat'
  | 'galabeya'
  | 'apron'
  | 'jersey'
  | 'vest'
  | 'police_uniform'
  | 'dress'
>;

export interface OutfitDrawCtx {
  tp: (h: number, w: number) => [number, number];
  pStr: (pts: Array<[number, number]>) => string;
  INK: string;
  oCol: string;
}

export function drawExtraOutfit(outfitType: ExtraOutfitType, ctx: OutfitDrawCtx): string {
  const { tp, pStr, INK, oCol } = ctx;
  const f1 = (pt: [number, number]) => `${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`;
  const lpt = (pt: [number, number]) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;

  switch (outfitType) {
    case 'chef_double':
      return `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(-0.04, 26), tp(-0.04, -26)])}" fill="#f8fafc" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="${tp(0.78, -6)[0].toFixed(1)}" cy="${tp(0.78, -6)[1].toFixed(1)}" r="3.5" fill="${oCol}"/>
        <circle cx="${tp(0.78, 8)[0].toFixed(1)}" cy="${tp(0.78, 8)[1].toFixed(1)}" r="3.5" fill="${oCol}"/>
        <circle cx="${tp(0.54, -6)[0].toFixed(1)}" cy="${tp(0.54, -6)[1].toFixed(1)}" r="3.5" fill="${oCol}"/>
        <circle cx="${tp(0.54, 8)[0].toFixed(1)}" cy="${tp(0.54, 8)[1].toFixed(1)}" r="3.5" fill="${oCol}"/>
        <circle cx="${tp(0.3, -6)[0].toFixed(1)}" cy="${tp(0.3, -6)[1].toFixed(1)}" r="3.5" fill="${oCol}"/>
        <circle cx="${tp(0.3, 8)[0].toFixed(1)}" cy="${tp(0.3, 8)[1].toFixed(1)}" r="3.5" fill="${oCol}"/>`;

    case 'mechanic_overall':
      return `<path d="${pStr([tp(0.94, -22), tp(0.94, 22), tp(0.02, 22), tp(0.02, -22)])}" fill="#e2e8f0" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.78, -23), tp(0.78, 23), tp(-0.1, 26), tp(-0.1, -26)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.95, -14))} L${f1(tp(0.76, -14))} M${f1(tp(0.95, 14))} L${f1(tp(0.76, 14))}" stroke="${oCol}" stroke-width="8" stroke-linecap="round"/>
        <rect x="${(tp(0.45, 0)[0] - 11).toFixed(1)}" y="${(tp(0.45, 0)[1] - 8).toFixed(1)}" width="22" height="16" rx="3" fill="#94a3b8" stroke="${INK}" stroke-width="3"/>`;

    case 'construction_vest':
      return `<path d="${pStr([tp(0.95, -23), tp(0.95, 23), tp(0.0, 22), tp(0.0, -22)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.62, -21))} L${f1(tp(0.62, 21))} M${f1(tp(0.28, -21))} L${f1(tp(0.28, 21))}" stroke="#fef08a" stroke-width="8"/>
        <path d="M${f1(tp(0.95, -10))} L${f1(tp(0.02, -10))} M${f1(tp(0.95, 10))} L${f1(tp(0.02, 10))}" stroke="#fef08a" stroke-width="5"/>`;

    case 'firefighter_suit':
      return `<path d="${pStr([tp(0.96, -28), tp(0.96, 28), tp(-0.22, 32), tp(-0.22, -32)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.5, -29))} L${f1(tp(0.5, 29))} M${f1(tp(0.05, -30))} L${f1(tp(0.05, 30))}" stroke="#fde047" stroke-width="9"/>
        <path d="M${f1(tp(0.5, -29))} L${f1(tp(0.5, 29))}" stroke="#e2e8f0" stroke-width="3"/>`;

    case 'pilot_uniform':
      return `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(0.0, 24), tp(0.0, -24)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="${lpt(tp(0.96, -9))} ${lpt(tp(0.96, 9))} ${lpt(tp(0.55, 0))}" fill="#f8fafc" stroke="${INK}" stroke-width="3"/>
        <path d="M${f1(tp(0.96, -25))} L${f1(tp(0.96, -12))} M${f1(tp(0.96, 12))} L${f1(tp(0.96, 25))}" stroke="#fbbf24" stroke-width="7"/>
        <path d="M${f1(tp(0.68, 8))} l16 -5 l-6 10 z" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>`;

    case 'judge_robe':
      return `<path d="${pStr([tp(0.97, -28), tp(0.97, 28), tp(-0.5, 48), tp(-0.5, -48)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.97, -14), tp(0.97, 14), tp(0.18, 12), tp(0.18, -12)])}" fill="#dc2626" stroke="#fde047" stroke-width="4"/>
        <path d="M${f1(tp(0.96, 0))} L${f1(tp(0.68, -7))} L${f1(tp(0.68, 7))} Z" fill="#f8fafc"/>`;

    case 'doctor_scrubs':
      return `<path d="${pStr([tp(0.95, -25), tp(0.95, 25), tp(-0.02, 24), tp(-0.02, -24)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="${lpt(tp(0.96, -10))} ${lpt(tp(0.96, 10))} ${lpt(tp(0.72, 0))}" fill="#f8fafc" stroke="${INK}" stroke-width="3"/>
        <path d="M${f1(tp(0.55, 10))} h12 M${f1(tp(0.55, 10))} v12" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`;

    case 'delivery_jacket':
      return `<path d="${pStr([tp(0.96, -27), tp(0.96, 27), tp(0.0, 26), tp(0.0, -26)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.7, -26))} L${f1(tp(0.7, 26))}" stroke="#fef08a" stroke-width="7"/>
        <rect x="${(tp(0.4, 8)[0] - 10).toFixed(1)}" y="${(tp(0.4, 8)[1] - 7).toFixed(1)}" width="20" height="14" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="3"/>`;

    case 'barista_apron':
      return `<path d="${pStr([tp(0.95, -24), tp(0.95, 24), tp(0.02, 22), tp(0.02, -22)])}" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.84, -18), tp(0.84, 18), tp(-0.26, 28), tp(-0.26, -26)])}" fill="${oCol}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="${(tp(0.28, 0)[0] - 14).toFixed(1)}" y="${(tp(0.28, 0)[1] - 9).toFixed(1)}" width="28" height="18" rx="3" fill="#78350f" stroke="${INK}" stroke-width="3"/>`;

    case 'graduation_gown':
      return `<path d="${pStr([tp(0.97, -28), tp(0.97, 28), tp(-0.5, 46), tp(-0.5, -46)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.96, -12))} L${f1(tp(0.28, -10))} M${f1(tp(0.96, 12))} L${f1(tp(0.28, 10))}" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/>`;

    case 'tracksuit':
      return `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(0.0, 24), tp(0.0, -24)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.95, -20))} L${f1(tp(0.02, -18))} M${f1(tp(0.95, 20))} L${f1(tp(0.02, 18))}" stroke="#ffffff" stroke-width="4"/>
        <path d="M${f1(tp(0.95, 0))} L${f1(tp(0.02, 0))}" stroke="#ffffff" stroke-width="3"/>`;

    case 'karate_gi':
      return `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(-0.12, 28), tp(-0.12, -28)])}" fill="#f8fafc" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.96, -12))} L${f1(tp(0.32, 10))} M${f1(tp(0.96, 12))} L${f1(tp(0.32, -8))}" stroke="${INK}" stroke-width="4"/>
        <path d="M${f1(tp(0.26, -27))} L${f1(tp(0.26, 27))}" stroke="${oCol}" stroke-width="10"/>`;

    case 'boxing_robe':
      return `<path d="${pStr([tp(0.97, -28), tp(0.97, 28), tp(-0.32, 38), tp(-0.32, -38)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.95, -8))} L${f1(tp(-0.3, -8))} M${f1(tp(0.95, 8))} L${f1(tp(-0.3, 8))}" stroke="#fde047" stroke-width="5"/>
        <path d="M${f1(tp(0.28, -28))} L${f1(tp(0.28, 28))}" stroke="#fde047" stroke-width="8"/>`;

    case 'swim_trunks':
      return `<path d="${pStr([tp(0.18, -24), tp(0.18, 24), tp(-0.18, 30), tp(-0.18, -30)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.16, -23))} L${f1(tp(0.16, 23))}" stroke="#ffffff" stroke-width="5"/>`;

    case 'scuba_suit':
      return `<path d="${pStr([tp(0.96, -24), tp(0.96, 24), tp(-0.1, 24), tp(-0.1, -24)])}" fill="#0f172a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.82, -16), tp(0.82, 16), tp(0.32, 14), tp(0.32, -14)])}" fill="${oCol}" stroke="${INK}" stroke-width="3"/>
        <path d="M${f1(tp(0.16, -24))} L${f1(tp(0.16, 24))}" stroke="#fbbf24" stroke-width="6"/>`;

    case 'astronaut_suit':
      return `<path d="${pStr([tp(0.97, -30), tp(0.97, 30), tp(-0.08, 30), tp(-0.08, -30)])}" fill="#f8fafc" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="${(tp(0.62, 0)[0] - 14).toFixed(1)}" y="${(tp(0.62, 0)[1] - 11).toFixed(1)}" width="28" height="22" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
        <circle cx="${tp(0.62, -6)[0].toFixed(1)}" cy="${tp(0.62, -6)[1].toFixed(1)}" r="4" fill="#ef4444"/>
        <circle cx="${tp(0.62, 6)[0].toFixed(1)}" cy="${tp(0.62, 6)[1].toFixed(1)}" r="4" fill="${oCol}"/>`;

    case 'hiking_vest':
      return `<path d="${pStr([tp(0.95, -23), tp(0.95, 23), tp(0.0, 22), tp(0.0, -22)])}" fill="#fef3c7" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.95, -25), tp(0.95, -5), tp(0.02, -5), tp(0.02, -25)])}" fill="${oCol}" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.95, 5), tp(0.95, 25), tp(0.02, 25), tp(0.02, 5)])}" fill="${oCol}" stroke="${INK}" stroke-width="5"/>
        <rect x="${(tp(0.32, 15)[0] - 7).toFixed(1)}" y="${(tp(0.32, 15)[1] - 7).toFixed(1)}" width="14" height="14" rx="2" fill="#d97706" stroke="${INK}" stroke-width="3"/>`;

    case 'tuxedo':
      return `<path d="${pStr([tp(0.97, -27), tp(0.97, 27), tp(-0.06, 25), tp(-0.06, -25)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="${lpt(tp(0.96, -12))} ${lpt(tp(0.96, 12))} ${lpt(tp(0.38, 0))}" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
        <path d="M${f1(tp(0.28, -24))} L${f1(tp(0.28, 24))}" stroke="#e2e8f0" stroke-width="5"/>`;

    case 'trench_coat':
      return `<path d="${pStr([tp(0.97, -28), tp(0.97, 28), tp(-0.44, 38), tp(-0.44, -38)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.96, -12))} L${f1(tp(0.62, 0))} L${f1(tp(0.96, 12))}" fill="none" stroke="${INK}" stroke-width="5"/>
        <path d="M${f1(tp(0.24, -30))} L${f1(tp(0.24, 30))}" stroke="${INK}" stroke-width="7"/>`;

    case 'abaya_embroidered':
      return `<path d="${pStr([tp(0.97, -26), tp(0.97, 26), tp(-0.52, 50), tp(-0.52, -50)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.95, 0))} L${f1(tp(-0.5, 0))}" stroke="#fbbf24" stroke-width="6" stroke-dasharray="10 6"/>
        <path d="M${f1(tp(0.84, -22))} Q${f1(tp(0.75, 0))} ${f1(tp(0.84, 22))}" fill="none" stroke="#fbbf24" stroke-width="4"/>`;

    case 'evening_gown':
      return `<path d="${pStr([tp(0.78, -22), tp(0.78, 22), tp(-0.54, 54), tp(-0.54, -54)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.25, -24))} L${f1(tp(0.25, 24))}" stroke="#fde047" stroke-width="5"/>`;

    case 'sweater_vest':
      return `<path d="${pStr([tp(0.95, -24), tp(0.95, 24), tp(0.0, 22), tp(0.0, -22)])}" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.94, -22), tp(0.7, 0), tp(0.94, 22), tp(0.02, 22), tp(0.02, -22)])}" fill="${oCol}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;

    case 'saidi_galabeya':
      return `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(-0.48, 42), tp(-0.48, -42)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.95, -25), tp(0.95, 25), tp(0.22, 24), tp(0.22, -24)])}" fill="#78350f" stroke="${INK}" stroke-width="5"/>
        <path d="M${f1(tp(0.94, 0))} L${f1(tp(0.24, 0))}" stroke="#fbbf24" stroke-width="4"/>`;

    case 'pharaoh_tunic':
      return `<path d="${pStr([tp(0.96, -24), tp(0.96, 24), tp(-0.28, 34), tp(-0.28, -34)])}" fill="#f8fafc" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(0.58, 16), tp(0.58, -16)])}" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <path d="M${f1(tp(0.2, -27))} L${f1(tp(0.2, 27))}" stroke="${oCol}" stroke-width="10"/>`;

    case 'pirate_coat':
      return `<path d="${pStr([tp(0.96, -27), tp(0.96, 27), tp(-0.36, 40), tp(-0.36, -40)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.92, -20))} L${f1(tp(0.18, 22))}" stroke="#fbbf24" stroke-width="7"/>
        <path d="M${f1(tp(0.22, -28))} L${f1(tp(0.22, 28))}" stroke="#b91c1c" stroke-width="8"/>`;

    case 'knight_armor':
      return `<path d="${pStr([tp(0.96, -28), tp(0.96, 28), tp(-0.1, 28), tp(-0.1, -28)])}" fill="#cbd5e1" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.62, -26))} L${f1(tp(0.62, 26))} M${f1(tp(0.88, 0))} L${f1(tp(0.1, 0))}" stroke="${oCol}" stroke-width="6"/>`;

    case 'leather_jacket':
      return `<path d="${pStr([tp(0.96, -28), tp(0.96, 28), tp(0.0, 26), tp(0.0, -26)])}" fill="#111827" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.95, -6))} L${f1(tp(0.02, 6))}" stroke="#cbd5e1" stroke-width="5"/>
        <path d="${pStr([tp(0.96, -24), tp(0.76, -12), tp(0.96, 0)])}" fill="${oCol}" stroke="${INK}" stroke-width="3"/>`;

    case 'denim_jacket':
      return `<path d="${pStr([tp(0.96, -27), tp(0.96, 27), tp(0.0, 25), tp(0.0, -25)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.94, 0))} L${f1(tp(0.02, 0))}" stroke="#fbbf24" stroke-width="3" stroke-dasharray="6 4"/>
        <rect x="${(tp(0.65, -13)[0] - 7).toFixed(1)}" y="${(tp(0.65, -13)[1] - 7).toFixed(1)}" width="14" height="14" rx="2" fill="none" stroke="#fbbf24" stroke-width="3"/>
        <rect x="${(tp(0.65, 13)[0] - 7).toFixed(1)}" y="${(tp(0.65, 13)[1] - 7).toFixed(1)}" width="14" height="14" rx="2" fill="none" stroke="#fbbf24" stroke-width="3"/>`;

    case 'winter_puffer':
      return `<path d="${pStr([tp(0.98, -32), tp(0.98, 32), tp(-0.04, 32), tp(-0.04, -32)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.72, -31))} L${f1(tp(0.72, 31))} M${f1(tp(0.46, -31))} L${f1(tp(0.46, 31))} M${f1(tp(0.2, -31))} L${f1(tp(0.2, 31))}" stroke="${INK}" stroke-width="4" opacity=".6"/>`;

    case 'superhero_cape':
      return `<path d="${pStr([tp(0.95, -24), tp(0.72, -58), tp(-0.48, -66), tp(0.02, -20)])}" fill="#dc2626" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(0.0, 23), tp(0.0, -23)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="${lpt(tp(0.76, 0))} ${lpt(tp(0.56, 14))} ${lpt(tp(0.44, 0))} ${lpt(tp(0.56, -14))}" fill="#fbbf24" stroke="${INK}" stroke-width="3"/>`;

    case 'princess_gown':
      return `<path d="${pStr([tp(0.92, -21), tp(0.92, 21), tp(-0.62, 62), tp(-0.62, -62)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.32, -24), tp(0.24, 0), tp(0.32, 24)])}" fill="none" stroke="#fde047" stroke-width="6"/>
        <path d="M${f1(tp(-0.52, -54))} Q${f1(tp(-0.42, 0))} ${f1(tp(-0.52, 54))}" fill="none" stroke="#fbcfe8" stroke-width="5"/>`;

    case 'giant_fur':
      return `<path d="${pStr([tp(0.98, -36), tp(0.98, 36), tp(-0.18, 34), tp(-0.18, -34)])}" fill="${oCol}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.94, -30))} L${f1(tp(0.18, 30))}" stroke="#f59e0b" stroke-width="9"/>
        <circle cx="${f1(tp(0.56, 0)).split(' ')[0]}" cy="${f1(tp(0.56, 0)).split(' ')[1]}" r="9" fill="#cbd5e1" stroke="${INK}" stroke-width="3"/>`;

    case 'dwarf_apron':
      return `<path d="${pStr([tp(0.96, -28), tp(0.96, 28), tp(-0.08, 30), tp(-0.08, -30)])}" fill="#475569" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.84, -18), tp(0.84, 18), tp(-0.22, 28), tp(-0.22, -28)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.24, -26))} L${f1(tp(0.24, 26))}" stroke="#fbbf24" stroke-width="6"/>`;

    case 'wizard_robe':
      return `<path d="${pStr([tp(0.97, -26), tp(0.97, 26), tp(-0.54, 48), tp(-0.54, -48)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${f1(tp(0.24, -28))} L${f1(tp(0.24, 28))}" stroke="#fbbf24" stroke-width="7"/>
        <circle cx="${f1(tp(0.62, -12)).split(' ')[0]}" cy="${f1(tp(0.62, -12)).split(' ')[1]}" r="5" fill="#fde047"/>
        <circle cx="${f1(tp(0.42, 14)).split(' ')[0]}" cy="${f1(tp(0.42, 14)).split(' ')[1]}" r="6" fill="#fde047"/>`;

    case 'pharaoh_royal':
      return `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(-0.34, 36), tp(-0.34, -36)])}" fill="#fef3c7" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.98, -32), tp(0.98, 32), tp(0.54, 22), tp(0.54, -22)])}" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <path d="M${f1(tp(0.24, -28))} L${f1(tp(0.24, 28))}" stroke="${oCol}" stroke-width="11"/>
        <path d="${pStr([tp(0.24, -10), tp(0.24, 10), tp(-0.38, 12), tp(-0.38, -12)])}" fill="${oCol}" stroke="${INK}" stroke-width="4"/>`;

    case 'monster_scales':
      return `<path d="${pStr([tp(0.98, -36), tp(0.98, 36), tp(-0.14, 32), tp(-0.14, -32)])}" fill="${oCol}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <polygon points="${lpt(tp(0.92, -34))} ${lpt(tp(0.8, -50))} ${lpt(tp(0.7, -34))}" fill="#fde047" stroke="${INK}" stroke-width="4"/>
        <polygon points="${lpt(tp(0.62, -33))} ${lpt(tp(0.5, -48))} ${lpt(tp(0.4, -33))}" fill="#fde047" stroke="${INK}" stroke-width="4"/>
        <circle cx="${f1(tp(0.66, 0)).split(' ')[0]}" cy="${f1(tp(0.66, 0)).split(' ')[1]}" r="12" fill="#86efac" stroke="${INK}" stroke-width="3"/>`;
  }
}
