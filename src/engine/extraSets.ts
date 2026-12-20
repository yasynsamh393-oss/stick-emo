import type { SetType } from '../types/stickman.ts';

export type ExtraSetType = Exclude<
  SetType,
  | 'bedroom_night'
  | 'bedroom_1760'
  | 'office_desk'
  | 'kitchen_fridge'
  | 'cairo_street'
  | 'exam_hall'
  | 'living_room_tv'
  | 'microbus_inside'
  | 'microbus_stop'
  | 'metro_station'
  | 'metro_inside'
  | 'ahwa_baladi'
  | 'car_interior'
  | 'supermarket'
  | 'clinic_hospital'
  | 'cairo_sky'
  | 'nile_corniche'
  | 'public_park'
  | 'beach_sea'
  | 'rooftop_night'
  | 'restaurant_koshary'
  | 'pharmacy_shop'
  | 'gym_club'
  | 'barber_shop'
  | 'wedding_hall'
  | 'football_pitch'
  | 'airport_terminal'
  | 'train_station'
  | 'bakery_oven'
  | 'classroom_school'
  | 'cinema_theater'
  | 'desert_pyramids'
  | 'police_station'
  | 'ramadan_street'
>;

export function drawExtraSet(
  set: ExtraSetType,
  progress: number,
  t: number,
  ctx: { W: number; H: number; INK: string }
): string {
  const { W, H, INK } = ctx;
  const wallFloor = (wallCol: string, floorCol: string, y = 1380) =>
    `<rect x="-1000" y="-800" width="${W + 2000}" height="${H + 1600}" fill="${wallCol}"/>
     <rect x="-1000" y="${y}" width="${W + 2000}" height="1200" fill="${floorCol}" stroke="${INK}" stroke-width="8"/>`;
  const sign = (title: string, bg: string, fg = '#ffffff', y = 390) =>
    `<rect x="230" y="${y}" width="620" height="84" rx="14" fill="${bg}" stroke="${INK}" stroke-width="7"/>
     <text x="540" y="${y + 56}" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="34" fill="${fg}">${title}</text>`;

  switch (set) {
    case 'dentist_clinic':
      return `${wallFloor('#e0f2fe', '#cbd5e1')}
      ${sign('عيادة الأسنان', '#0284c7')}
      <rect x="640" y="960" width="240" height="420" rx="22" fill="#38bdf8" stroke="${INK}" stroke-width="7"/>
      <circle cx="760" cy="700" r="34" fill="#fef08a" stroke="${INK}" stroke-width="6"/>
      <path d="M540 520 L760 666" stroke="#64748b" stroke-width="10"/>`;

    case 'courtroom':
      return `${wallFloor('#78350f', '#451a03')}
      ${sign('قاعة المحكمة — عدالة', '#991b1b', '#fde047')}
      <rect x="190" y="940" width="700" height="440" rx="10" fill="#92400e" stroke="${INK}" stroke-width="8"/>
      <rect x="380" y="880" width="320" height="60" rx="8" fill="#b45309" stroke="${INK}" stroke-width="6"/>`;

    case 'tv_studio':
      return `${wallFloor('#0f172a', '#1e293b')}
      ${sign('بث مباشر — ON AIR', '#dc2626')}
      <rect x="140" y="540" width="800" height="360" rx="16" fill="#1d4ed8" stroke="#38bdf8" stroke-width="8"/>
      <circle cx="230" cy="432" r="14" fill="${Math.sin(t * 8) > 0 ? '#ef4444' : '#7f1d1d'}"/>
      <rect x="280" y="1140" width="520" height="240" rx="16" fill="#0284c7" stroke="${INK}" stroke-width="7"/>`;

    case 'bank_branch':
      return `${wallFloor('#e2e8f0', '#94a3b8')}
      ${sign('البنك المركزي — خدمة العملاء', '#065f46', '#fde047')}
      <rect x="120" y="960" width="840" height="420" rx="10" fill="#cbd5e1" stroke="${INK}" stroke-width="7"/>
      <rect x="200" y="760" width="680" height="200" fill="#bae6fd" fill-opacity=".45" stroke="${INK}" stroke-width="6"/>`;

    case 'car_wash': {
      const foam = Math.sin(t * 5) * 14;
      return `${wallFloor('#0ea5e9', '#334155')}
      ${sign('مغسلة السيارات', '#1e40af')}
      <rect x="200" y="680" width="80" height="700" rx="16" fill="#f43f5e" stroke="${INK}" stroke-width="7"/>
      <rect x="800" y="680" width="80" height="700" rx="16" fill="#f43f5e" stroke="${INK}" stroke-width="7"/>
      <circle cx="${380 + foam}" cy="760" r="38" fill="#ffffff" opacity=".85"/>
      <circle cx="${540 - foam}" cy="730" r="46" fill="#ffffff" opacity=".85"/>
      <circle cx="${700 + foam}" cy="770" r="34" fill="#ffffff" opacity=".85"/>`;
    }

    case 'mechanic_garage':
      return `${wallFloor('#475569', '#1e293b')}
      ${sign('ورشة الميكانيكي الأسطى', '#b45309')}
      <rect x="120" y="620" width="220" height="400" rx="8" fill="#991b1b" stroke="${INK}" stroke-width="7"/>
      <circle cx="880" cy="1260" r="78" fill="#111827" stroke="${INK}" stroke-width="7"/>
      <circle cx="880" cy="1260" r="34" fill="#cbd5e1"/>`;

    case 'gas_station':
      return `${wallFloor('#38bdf8', '#475569')}
      <rect x="60" y="340" width="960" height="120" rx="14" fill="#dc2626" stroke="${INK}" stroke-width="8"/>
      <text x="540" y="418" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="40" fill="#fde047">محطة بنزين 95</text>
      <rect x="180" y="880" width="170" height="500" rx="14" fill="#ef4444" stroke="${INK}" stroke-width="7"/>
      <rect x="205" y="930" width="120" height="90" rx="6" fill="#bbf7d0" stroke="${INK}" stroke-width="4"/>`;

    case 'mall_escalator':
      return `${wallFloor('#f8fafc', '#cbd5e1')}
      ${sign('مول سيتي سنتر', '#7c3aed')}
      <polygon points="100,1380 960,820 960,960 260,1380" fill="#94a3b8" stroke="${INK}" stroke-width="7"/>
      <path d="M100 1320 L960 760" stroke="#0f172a" stroke-width="18" stroke-linecap="round"/>`;

    case 'elevator_stuck': {
      const flicker = Math.sin(t * 16) > 0.7 ? 0.5 : 1;
      return `${wallFloor('#64748b', '#334155')}
      <rect x="120" y="340" width="840" height="1040" rx="12" fill="#94a3b8" stroke="${INK}" stroke-width="8" opacity="${flicker}"/>
      <line x1="540" y1="340" x2="540" y2="1380" stroke="${INK}" stroke-width="8"/>
      <rect x="820" y="760" width="90" height="280" rx="10" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
      <circle cx="865" cy="840" r="14" fill="#ef4444"/>`;
    }

    case 'museum_hall':
      return `${wallFloor('#fef3c7', '#b45309')}
      ${sign('المتحف المصري الكبير', '#78350f', '#fde047')}
      <rect x="180" y="640" width="220" height="740" fill="#fde68a" stroke="${INK}" stroke-width="7"/>
      <rect x="680" y="640" width="220" height="740" fill="#fde68a" stroke="${INK}" stroke-width="7"/>
      <rect x="420" y="1020" width="240" height="360" fill="#92400e" stroke="${INK}" stroke-width="7"/>
      <circle cx="540" cy="940" r="56" fill="#fbbf24" stroke="${INK}" stroke-width="6"/>`;

    case 'library_quiet':
      return `${wallFloor('#fef3c7', '#92400e')}
      ${sign('المكتبة — ممنوع الكلام تماما', '#14532d')}
      ${[120, 740]
        .map(
          (bx) => `<rect x="${bx}" y="540" width="220" height="840" rx="6" fill="#78350f" stroke="${INK}" stroke-width="7"/>
          <path d="M${bx + 20} 680 h180 M${bx + 20} 840 h180 M${bx + 20} 1000 h180" stroke="#fbbf24" stroke-width="14"/>`
        )
        .join('')}`;

    case 'wedding_street':
      return `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="#1e1b4b"/>
      <path d="M-200 540 Q540 620 1280 540" fill="none" stroke="#fbbf24" stroke-width="7"/>
      ${[150, 340, 540, 740, 930]
        .map((cx, i) => `<circle cx="${cx}" cy="585" r="22" fill="${['#ef4444', '#22c55e', '#fde047', '#38bdf8', '#ec4899'][i]}"/>`)
        .join('')}
      <rect x="-400" y="1380" width="${W + 800}" height="900" fill="#334155" stroke="${INK}" stroke-width="8"/>`;

    case 'barbecue_balcony': {
      const smoke = Math.sin(t * 4) * 14;
      return `${wallFloor('#0f172a', '#78350f')}
      <rect x="80" y="880" width="920" height="500" fill="none" stroke="#1e293b" stroke-width="10"/>
      <rect x="680" y="1060" width="220" height="90" rx="10" fill="#111827" stroke="${INK}" stroke-width="6"/>
      <rect x="700" y="1150" width="18" height="230" fill="#1e293b"/>
      <rect x="862" y="1150" width="18" height="230" fill="#1e293b"/>
      <circle cx="${790 + smoke}" cy="980" r="26" fill="#cbd5e1" opacity=".5"/>
      <circle cx="${760 - smoke}" cy="920" r="32" fill="#e2e8f0" opacity=".35"/>`;
    }

    case 'laundry_balcony':
      return `${wallFloor('#38bdf8', '#cbd5e1')}
      <path d="M40 620 Q540 690 1040 620" fill="none" stroke="${INK}" stroke-width="6"/>
      <rect x="210" y="650" width="110" height="140" rx="8" fill="#ef4444" stroke="${INK}" stroke-width="5"/>
      <rect x="460" y="668" width="130" height="150" rx="8" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      <rect x="740" y="646" width="110" height="135" rx="8" fill="#22c55e" stroke="${INK}" stroke-width="5"/>`;

    case 'gaming_cyber':
      return `${wallFloor('#090d16', '#1e1b4b')}
      ${sign('سايبر جيمرز — RGB', '#6d28d9', '#22d3ee')}
      ${[140, 440, 740]
        .map(
          (mx) => `<rect x="${mx}" y="940" width="200" height="140" rx="10" fill="#0ea5e9" stroke="#ec4899" stroke-width="6"/>
          <rect x="${mx + 80}" y="1080" width="40" height="60" fill="#1e293b"/>`
        )
        .join('')}`;

    case 'podcast_studio':
      return `${wallFloor('#1e293b', '#0f172a')}
      ${sign('ستوديو البودكاست', '#b91c1c', '#fef08a')}
      <rect x="180" y="1140" width="720" height="240" rx="16" fill="#78350f" stroke="${INK}" stroke-width="7"/>
      <rect x="520" y="960" width="40" height="180" fill="#475569" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="540" cy="940" rx="34" ry="44" fill="#0f172a" stroke="#fbbf24" stroke-width="5"/>`;

    case 'amusement_park': {
      const spin = (progress * 90 + t * 18) % 360;
      return `${wallFloor('#38bdf8', '#16a34a')}
      <g transform="translate(540 760) rotate(${spin})">
        <circle r="260" fill="none" stroke="#f43f5e" stroke-width="14"/>
        <line x1="-260" y1="0" x2="260" y2="0" stroke="#fbbf24" stroke-width="8"/>
        <line x1="0" y1="-260" x2="0" y2="260" stroke="#fbbf24" stroke-width="8"/>
      </g>
      <path d="M400 1380 L540 760 L680 1380" fill="none" stroke="#1e293b" stroke-width="14"/>`;
    }

    case 'zoo_cage':
      return `${wallFloor('#86efac', '#d97706')}
      ${sign('حديقة الحيوانات', '#15803d', '#fef08a')}
      <rect x="140" y="540" width="800" height="840" fill="none" stroke="#1e293b" stroke-width="12"/>
      ${[240, 360, 480, 600, 720, 840]
        .map((bx) => `<line x1="${bx}" y1="540" x2="${bx}" y2="1380" stroke="#334155" stroke-width="10"/>`)
        .join('')}`;

    case 'aquarium_tunnel': {
      const swim = Math.sin(t * 2) * 40;
      return `${wallFloor('#0369a1', '#0f172a')}
      <path d="M80 1380 Q540 420 1000 1380" fill="#38bdf8" fill-opacity=".35" stroke="#bae6fd" stroke-width="10"/>
      <ellipse cx="${400 + swim}" cy="760" rx="48" ry="24" fill="#f97316" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="${720 - swim}" cy="920" rx="56" ry="26" fill="#fde047" stroke="${INK}" stroke-width="4"/>`;
    }

    case 'camping_forest':
      return `${wallFloor('#0f172a', '#14532d')}
      <polygon points="80,1380 200,720 320,1380" fill="#15803d" stroke="${INK}" stroke-width="7"/>
      <polygon points="740,1380 880,680 1020,1380" fill="#166534" stroke="${INK}" stroke-width="7"/>
      <polygon points="340,1380 540,980 740,1380" fill="#f97316" stroke="${INK}" stroke-width="8"/>`;

    case 'snow_mountain':
      return `${wallFloor('#7dd3fc', '#f8fafc')}
      <polygon points="40,1380 340,720 660,1380" fill="#94a3b8" stroke="${INK}" stroke-width="8"/>
      <polygon points="440,1380 760,640 1060,1380" fill="#64748b" stroke="${INK}" stroke-width="8"/>
      <polygon points="240,940 340,720 440,940" fill="#ffffff"/>
      <polygon points="640,900 760,640 880,900" fill="#ffffff"/>`;

    case 'space_station':
      return `${wallFloor('#020617', '#334155')}
      <circle cx="240" cy="600" r="140" fill="#0284c7" stroke="#e2e8f0" stroke-width="10"/>
      <circle cx="840" cy="520" r="36" fill="#f59e0b"/>
      ${[120, 380, 620, 880, 960].map((sx, i) => `<circle cx="${sx}" cy="${420 + i * 70}" r="6" fill="#fde047"/>`).join('')}
      <rect x="420" y="960" width="240" height="420" rx="18" fill="#1e293b" stroke="#38bdf8" stroke-width="7"/>`;

    case 'submarine_inside':
      return `${wallFloor('#0f172a', '#1e293b')}
      <circle cx="320" cy="760" r="110" fill="#0369a1" stroke="#fbbf24" stroke-width="14"/>
      <circle cx="760" cy="760" r="110" fill="#0369a1" stroke="#fbbf24" stroke-width="14"/>
      <path d="M-100 500 h1280" stroke="#475569" stroke-width="20"/>`;

    case 'pirate_ship':
      return `${wallFloor('#0284c7', '#78350f')}
      <rect x="520" y="380" width="26" height="1000" fill="#451a03" stroke="${INK}" stroke-width="6"/>
      <polygon points="546,440 940,760 546,980" fill="#f8fafc" stroke="${INK}" stroke-width="7"/>
      <rect x="-400" y="1320" width="${W + 800}" height="100" fill="#0369a1" opacity=".85"/>`;

    case 'medieval_castle':
      return `${wallFloor('#64748b', '#475569')}
      <path d="M120 1380 V780 Q540 500 960 780 V1380 Z" fill="#334155" stroke="${INK}" stroke-width="8"/>
      <rect x="240" y="880" width="60" height="140" rx="8" fill="#f97316"/>
      <rect x="780" y="880" width="60" height="140" rx="8" fill="#f97316"/>`;

    case 'circus_tent':
      return `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="#fef3c7"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 180}" y="300" width="90" height="1080" fill="#dc2626"/>`).join('')}
      <rect x="-400" y="1380" width="${W + 800}" height="900" fill="#fbbf24" stroke="${INK}" stroke-width="8"/>`;

    case 'concert_stage':
      return `${wallFloor('#090d16', '#1e1b4b')}
      <polygon points="180,360 440,1380 80,1380" fill="#38bdf8" opacity=".25"/>
      <polygon points="900,360 1000,1380 640,1380" fill="#ec4899" opacity=".25"/>
      <rect x="120" y="1280" width="840" height="100" fill="#334155" stroke="${INK}" stroke-width="7"/>`;

    case 'art_gallery':
      return `${wallFloor('#f8fafc', '#e2e8f0')}
      <rect x="140" y="600" width="220" height="280" fill="#38bdf8" stroke="#b45309" stroke-width="14"/>
      <rect x="430" y="560" width="220" height="300" fill="#fde047" stroke="#b45309" stroke-width="14"/>
      <rect x="720" y="600" width="220" height="280" fill="#f43f5e" stroke="#b45309" stroke-width="14"/>`;

    case 'jewelry_shop':
      return `${wallFloor('#1e1b4b', '#312e81')}
      ${sign('مجوهرات الألماظ', '#fbbf24', '#0f172a')}
      <rect x="140" y="1060" width="800" height="320" rx="10" fill="#bae6fd" fill-opacity=".35" stroke="#fbbf24" stroke-width="8"/>
      <polygon points="360,1040 400,980 440,1040" fill="#38bdf8" stroke="#ffffff" stroke-width="4"/>`;

    case 'electronics_store':
      return `${wallFloor('#0f172a', '#1e293b')}
      ${sign('توكيل الموبايلات واللابتوب', '#0284c7')}
      <rect x="140" y="640" width="220" height="340" rx="12" fill="#38bdf8" stroke="${INK}" stroke-width="7"/>
      <rect x="430" y="640" width="220" height="340" rx="12" fill="#22c55e" stroke="${INK}" stroke-width="7"/>
      <rect x="720" y="640" width="220" height="340" rx="12" fill="#f59e0b" stroke="${INK}" stroke-width="7"/>`;

    case 'clothes_boutique':
      return `${wallFloor('#fdf2f8', '#fbcfe8')}
      ${sign('بوتيك أزياء', '#be185d')}
      <path d="M160 760 h760" stroke="${INK}" stroke-width="10"/>
      ${[240, 420, 600, 780]
        .map((hx, i) => `<rect x="${hx - 40}" y="770" width="80" height="180" rx="10" fill="${['#ef4444', '#3b82f6', '#10b981', '#a855f7'][i]}" stroke="${INK}" stroke-width="5"/>`)
        .join('')}`;

    case 'shoe_store':
      return `${wallFloor('#fffbeb', '#fde68a')}
      ${sign('محل الجزم والرياضة', '#ea580c')}
      ${[660, 860, 1060]
        .map((sy) => `<rect x="140" y="${sy}" width="800" height="20" rx="5" fill="#78350f"/>`)
        .join('')}`;

    case 'icecream_shop':
      return `${wallFloor('#fdf2f8', '#bae6fd')}
      ${sign('أيس كريم السعادة', '#ec4899')}
      <rect x="160" y="1060" width="760" height="320" rx="14" fill="#f9a8d4" stroke="${INK}" stroke-width="7"/>
      <circle cx="340" cy="1020" r="46" fill="#f472b6" stroke="${INK}" stroke-width="5"/>
      <circle cx="540" cy="1020" r="46" fill="#fef08a" stroke="${INK}" stroke-width="5"/>
      <circle cx="740" cy="1020" r="46" fill="#86efac" stroke="${INK}" stroke-width="5"/>`;

    case 'shawarma_stand':
      return `${wallFloor('#fef3c7', '#475569')}
      ${sign('ملك الشاورما السوري', '#b91c1c', '#fde047')}
      <rect x="160" y="1020" width="760" height="360" rx="10" fill="#dc2626" stroke="${INK}" stroke-width="7"/>
      <polygon points="720,660 820,660 795,1000 745,1000" fill="#b45309" stroke="${INK}" stroke-width="6"/>`;

    case 'ful_cart_morning':
      return `${wallFloor('#7dd3fc', '#64748b')}
      <circle cx="860" cy="490" r="64" fill="#fde047" stroke="${INK}" stroke-width="5"/>
      <rect x="260" y="1040" width="560" height="240" rx="14" fill="#16a34a" stroke="${INK}" stroke-width="8"/>
      <text x="540" y="1170" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="40" fill="#fde047">فول وطعمية سخن</text>
      <circle cx="340" cy="1330" r="48" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
      <circle cx="740" cy="1330" r="48" fill="#1e293b" stroke="${INK}" stroke-width="6"/>`;

    case 'tea_balcony':
      return `${wallFloor('#fb923c', '#92400e')}
      <circle cx="540" cy="700" r="95" fill="#fde047"/>
      <rect x="80" y="1060" width="920" height="320" fill="none" stroke="#1e293b" stroke-width="10"/>`;

    case 'bathroom_mirror':
      return `${wallFloor('#e0f2fe', '#94a3b8')}
      <rect x="300" y="480" width="480" height="520" rx="28" fill="#bae6fd" stroke="#475569" stroke-width="12"/>
      <rect x="380" y="1140" width="320" height="240" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="7"/>`;

    case 'hallway_stairs':
      return `${wallFloor('#e2e8f0', '#94a3b8')}
      ${[0, 1, 2, 3, 4]
        .map((i) => `<rect x="${120 + i * 160}" y="${1300 - i * 95}" width="200" height="${80 + i * 95}" fill="#cbd5e1" stroke="${INK}" stroke-width="6"/>`)
        .join('')}`;

    case 'roof_watertank':
      return `${wallFloor('#0284c7', '#94a3b8')}
      <rect x="640" y="760" width="260" height="440" rx="34" fill="#0ea5e9" stroke="${INK}" stroke-width="8"/>
      <rect x="680" y="1200" width="24" height="180" fill="#475569"/>
      <rect x="836" y="1200" width="24" height="180" fill="#475569"/>`;

    case 'village_farm':
      return `${wallFloor('#38bdf8', '#22c55e')}
      <rect x="-400" y="1240" width="${W + 800}" height="140" fill="#86efac"/>
      <path d="M540 820 V1380" stroke="#78350f" stroke-width="24"/>
      <circle cx="540" cy="780" r="130" fill="#15803d" stroke="${INK}" stroke-width="7"/>`;

    case 'nile_boat_deck': {
      const wave = Math.sin(t * 3) * 10;
      return `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="#0284c7"/>
      <rect x="-400" y="${1200 + wave}" width="${W + 800}" height="1000" fill="#0369a1" stroke="${INK}" stroke-width="8"/>
      <polygon points="100,1360 980,1360 880,1520 200,1520" fill="#b45309" stroke="${INK}" stroke-width="8"/>`;
    }

    case 'oasis_palm':
      return `${wallFloor('#38bdf8', '#fbbf24')}
      <ellipse cx="540" cy="1440" rx="360" ry="90" fill="#0ea5e9" stroke="${INK}" stroke-width="7"/>
      <rect x="200" y="640" width="32" height="740" fill="#78350f" stroke="${INK}" stroke-width="6"/>
      <circle cx="216" cy="640" r="90" fill="#16a34a" stroke="${INK}" stroke-width="6"/>`;

    case 'mosque_courtyard':
      return `${wallFloor('#7dd3fc', '#fef3c7')}
      <path d="M320 960 Q540 580 760 960 Z" fill="#fbbf24" stroke="${INK}" stroke-width="8"/>
      <rect x="160" y="540" width="90" height="840" fill="#fde68a" stroke="${INK}" stroke-width="7"/>`;

    case 'university_campus':
      return `${wallFloor('#38bdf8', '#22c55e')}
      <rect x="180" y="640" width="720" height="740" fill="#e2e8f0" stroke="${INK}" stroke-width="8"/>
      <polygon points="140,640 540,440 940,640" fill="#991b1b" stroke="${INK}" stroke-width="8"/>
      <text x="540" y="595" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="36" fill="#fde047">الجامعة</text>`;

    case 'graduation_stage':
      return `${wallFloor('#1e1b4b', '#78350f')}
      ${sign('حفل التخرج الدفعة الذهبية', '#fbbf24', '#0f172a')}
      <rect x="100" y="1240" width="880" height="140" fill="#991b1b" stroke="${INK}" stroke-width="7"/>`;

    case 'job_interview':
      return `${wallFloor('#f8fafc', '#cbd5e1')}
      ${sign('مقابلة عمل — HR', '#0f172a')}
      <rect x="200" y="1140" width="680" height="240" rx="10" fill="#78350f" stroke="${INK}" stroke-width="7"/>`;

    case 'factory_floor':
      return `${wallFloor('#475569', '#334155')}
      ${sign('خط الإنتاج — سلامة أولا', '#ca8a04', '#0f172a')}
      <rect x="80" y="1160" width="920" height="120" rx="12" fill="#1e293b" stroke="${INK}" stroke-width="7"/>
      <circle cx="240" cy="1220" r="34" fill="#94a3b8"/>
      <circle cx="540" cy="1220" r="34" fill="#94a3b8"/>
      <circle cx="840" cy="1220" r="34" fill="#94a3b8"/>`;

    case 'construction_site':
      return `${wallFloor('#7dd3fc', '#d97706')}
      <rect x="760" y="420" width="60" height="960" fill="#facc15" stroke="${INK}" stroke-width="7"/>
      <rect x="260" y="460" width="620" height="54" fill="#facc15" stroke="${INK}" stroke-width="7"/>`;

    case 'fire_station':
      return `${wallFloor('#cbd5e1', '#64748b')}
      ${sign('نقطة المطافي — طوارئ', '#dc2626')}
      <rect x="515" y="470" width="28" height="910" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>`;

    case 'sauna_spa': {
      const steam = Math.sin(t * 2.5) * 18;
      return `${wallFloor('#92400e', '#78350f')}
      ${[580, 740, 900, 1060].map((ly) => `<line x1="-600" y1="${ly}" x2="1680" y2="${ly}" stroke="#451a03" stroke-width="6"/>`).join('')}
      <circle cx="${360 + steam}" cy="840" r="64" fill="#ffffff" opacity=".22"/>
      <circle cx="${720 - steam}" cy="920" r="78" fill="#ffffff" opacity=".22"/>`;
    }

    case 'pyramid_construction':
      return `${wallFloor('#0ea5e9', '#f59e0b', 1360)}
      <circle cx="880" cy="480" r="76" fill="#fde047" stroke="${INK}" stroke-width="6"/>
      <polygon points="120,1360 440,860 760,1360" fill="#d97706" stroke="${INK}" stroke-width="8"/>
      <polygon points="260,1135 620,1135 550,1025 330,1025" fill="#b45309" stroke="${INK}" stroke-width="6"/>
      <rect x="660" y="760" width="24" height="600" fill="#78350f" stroke="${INK}" stroke-width="6"/>
      <rect x="440" y="760" width="280" height="26" fill="#92400e" stroke="${INK}" stroke-width="6"/>`;

    case 'pharaoh_palace':
      return `${wallFloor('#fef3c7', '#d97706')}
      ${sign('قصر الفرعون — الجيزة القديمة', '#b45309', '#fef08a')}
      <rect x="130" y="540" width="90" height="840" fill="#fde68a" stroke="${INK}" stroke-width="8"/>
      <rect x="860" y="540" width="90" height="840" fill="#fde68a" stroke="${INK}" stroke-width="8"/>
      <path d="M110 540 h130 M840 540 h130" stroke="#fbbf24" stroke-width="18" stroke-linecap="round"/>
      <circle cx="540" cy="640" r="56" fill="#fbbf24" stroke="${INK}" stroke-width="6"/>`;

    case 'giants_kingdom':
      return `${wallFloor('#38bdf8', '#4d7c0f', 1360)}
      <polygon points="-240,1360 120,760 460,1360" fill="#64748b" stroke="${INK}" stroke-width="8"/>
      <polygon points="620,1360 980,720 1320,1360" fill="#475569" stroke="${INK}" stroke-width="8"/>
      <rect x="430" y="580" width="220" height="120" rx="18" fill="#ffffff" opacity="0.65"/>`;

    case 'dwarf_village':
      return `${wallFloor('#1e293b', '#78350f')}
      <path d="M80 1380 Q240 1040 400 1380 Z" fill="#b45309" stroke="${INK}" stroke-width="8"/>
      <path d="M680 1380 Q840 1040 1000 1380 Z" fill="#b45309" stroke="${INK}" stroke-width="8"/>
      <circle cx="240" cy="1260" r="32" fill="#fde047" stroke="${INK}" stroke-width="6"/>
      <circle cx="840" cy="1260" r="32" fill="#fde047" stroke="${INK}" stroke-width="6"/>`;

    case 'princess_tower':
      return `${wallFloor('#7c3aed', '#22c55e', 1360)}
      <rect x="260" y="560" width="560" height="800" fill="#e2e8f0" stroke="${INK}" stroke-width="8"/>
      <polygon points="220,560 540,340 860,560" fill="#ec4899" stroke="${INK}" stroke-width="8"/>
      <path d="M450 1360 V1060 Q540 960 630 1060 V1360 Z" fill="#92400e" stroke="${INK}" stroke-width="7"/>
      <circle cx="540" cy="740" r="54" fill="#fde047" stroke="${INK}" stroke-width="6"/>`;

    case 'dragon_cavern': {
      const lavaGlow = 0.72 + Math.sin(t * 6) * 0.25;
      return `${wallFloor('#1c1917', '#44403c')}
      <polygon points="-150,0 140,340 320,0" fill="#292524" stroke="${INK}" stroke-width="7"/>
      <polygon points="740,0 920,380 1200,0" fill="#292524" stroke="${INK}" stroke-width="7"/>
      <ellipse cx="540" cy="1540" rx="520" ry="70" fill="#f97316" opacity="${lavaGlow}" stroke="${INK}" stroke-width="6"/>`;
    }

    case 'enchanted_forest':
      return `${wallFloor('#064e3b', '#14532d', 1360)}
      <rect x="110" y="520" width="60" height="840" fill="#78350f" stroke="${INK}" stroke-width="7"/>
      <circle cx="140" cy="520" r="140" fill="#16a34a" stroke="${INK}" stroke-width="7"/>
      <rect x="910" y="520" width="60" height="840" fill="#78350f" stroke="${INK}" stroke-width="7"/>
      <circle cx="940" cy="520" r="140" fill="#15803d" stroke="${INK}" stroke-width="7"/>
      <circle cx="340" cy="760" r="12" fill="#fde047" opacity="0.8"/>
      <circle cx="720" cy="680" r="10" fill="#38bdf8" opacity="0.8"/>`;

    case 'treasure_vault':
      return `${wallFloor('#1e1b4b', '#475569')}
      ${sign('خزنة الكنوز والأسرار', '#fbbf24', '#0f172a')}
      <circle cx="540" cy="860" r="210" fill="#334155" stroke="#fbbf24" stroke-width="12"/>
      <circle cx="540" cy="860" r="120" fill="#1e293b" stroke="${INK}" stroke-width="8"/>
      <ellipse cx="260" cy="1370" rx="120" ry="42" fill="#fbbf24" stroke="${INK}" stroke-width="6"/>
      <ellipse cx="820" cy="1370" rx="120" ry="42" fill="#fbbf24" stroke="${INK}" stroke-width="6"/>`;
  }
}
