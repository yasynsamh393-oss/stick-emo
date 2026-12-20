import type { PropType } from '../types/stickman.ts';

export type ExtraPropType = Exclude<
  PropType,
  | 'none'
  | 'phone'
  | 'four_phones'
  | 'candle'
  | 'alarm_clock'
  | 'coffee_cup'
  | 'exam_paper'
  | 'wallet'
  | 'laptop'
  | 'paper_note'
  | 'money'
  | 'ticket'
  | 'tea_glass'
  | 'bag'
  | 'steering_wheel'
  | 'mic'
  | 'keys'
  | 'plate_food'
  | 'box'
  | 'balloon'
  | 'umbrella'
  | 'briefcase'
  | 'broom'
  | 'trophy'
  | 'camera'
  | 'syringe'
  | 'thermometer'
  | 'medicine_box'
  | 'shopping_bag'
  | 'wings'
  | 'helmet'
  | 'stethoscope'
  | 'book'
  | 'newspaper'
  | 'wrench'
  | 'megaphone'
  | 'ice_cream'
  | 'fan_hand'
  | 'dumbbell'
  | 'scissors'
  | 'football'
  | 'oud_guitar'
  | 'frying_pan'
  | 'rolling_pin'
  | 'pizza_box'
  | 'gift_box'
  | 'flower_bouquet'
  | 'flashlight'
  | 'magic_wand'
  | 'passport'
  | 'remote_control'
  | 'magnifying_glass'
>;

export function drawExtraProp(
  prop: ExtraPropType,
  x: number,
  y: number,
  opts: { progress?: number; t?: number; text?: string },
  INK: string
): string {
  const { t = 0 } = opts;
  const gx = x.toFixed(1);
  const gy = y.toFixed(1);

  switch (prop) {
    // 1. طعام ومشروبات (20)
    case 'shawarma_wrap':
      return `<g transform="translate(${gx} ${gy}) rotate(-18)">
        <rect x="-14" y="-36" width="28" height="72" rx="12" fill="#fde68a" stroke="${INK}" stroke-width="5"/>
        <path d="M-12 6 h24 l-3 28 h-18 z" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
        <circle cx="-4" cy="-22" r="5" fill="#dc2626"/>
        <circle cx="5" cy="-24" r="5" fill="#16a34a"/>
      </g>`;
    case 'falafel_sandwich':
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <ellipse cx="0" cy="4" rx="28" ry="22" fill="#eab308" stroke="${INK}" stroke-width="5"/>
        <circle cx="-10" cy="-8" r="9" fill="#65a30d" stroke="${INK}" stroke-width="3"/>
        <circle cx="8" cy="-10" r="9" fill="#15803d" stroke="${INK}" stroke-width="3"/>
        <circle cx="0" cy="-14" r="7" fill="#dc2626"/>
      </g>`;
    case 'koshary_bowl':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-32 -4 L32 -4 L22 24 L-22 24 Z" fill="#f8fafc" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <ellipse cx="0" cy="-6" rx="28" ry="10" fill="#d97706" stroke="${INK}" stroke-width="4"/>
        <path d="M-16 -10 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#b91c1c" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    case 'watermelon_slice':
      return `<g transform="translate(${gx} ${gy}) rotate(-12)">
        <path d="M-32 -8 Q0 36 32 -8 Z" fill="#16a34a" stroke="${INK}" stroke-width="5"/>
        <path d="M-26 -8 Q0 24 26 -8 Z" fill="#ef4444"/>
        <circle cx="-8" cy="-1" r="2.5" fill="${INK}"/>
        <circle cx="2" cy="4" r="2.5" fill="${INK}"/>
        <circle cx="10" cy="-2" r="2.5" fill="${INK}"/>
      </g>`;
    case 'mango_fruit':
      return `<g transform="translate(${gx} ${gy}) rotate(12)">
        <path d="M-16 -20 Q18 -26 22 4 Q16 28 -10 22 Q-26 8 -16 -20 Z" fill="#f59e0b" stroke="${INK}" stroke-width="5"/>
        <path d="M2 -22 q10 -10 14 -2" fill="#16a34a" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'donut':
      return `<g transform="translate(${gx} ${gy})">
        <circle r="24" fill="#d97706" stroke="${INK}" stroke-width="5"/>
        <circle r="22" fill="#f472b6"/>
        <circle r="8" fill="#fef3c7" stroke="${INK}" stroke-width="4"/>
        <path d="M-12 -8 h5 M8 -10 l4 4 M-8 12 h6" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    case 'burger':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-28 0 Q-28 -26 0 -26 Q28 -26 28 0 Z" fill="#f59e0b" stroke="${INK}" stroke-width="5"/>
        <rect x="-30" y="0" width="60" height="8" rx="4" fill="#16a34a" stroke="${INK}" stroke-width="3"/>
        <rect x="-28" y="8" width="56" height="10" rx="4" fill="#78350f" stroke="${INK}" stroke-width="4"/>
        <rect x="-26" y="18" width="52" height="10" rx="5" fill="#d97706" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'fries_box':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-14" y="-32" width="7" height="28" rx="2" fill="#facc15" stroke="${INK}" stroke-width="3"/>
        <rect x="-4" y="-38" width="7" height="32" rx="2" fill="#fde047" stroke="${INK}" stroke-width="3"/>
        <rect x="6" y="-30" width="7" height="26" rx="2" fill="#facc15" stroke="${INK}" stroke-width="3"/>
        <polygon points="-20,-10 20,-10 15,26 -15,26" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'soda_can':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-16" y="-28" width="32" height="56" rx="6" fill="#ef4444" stroke="${INK}" stroke-width="5"/>
        <rect x="-16" y="-8" width="32" height="14" fill="#ffffff"/>
        <ellipse cx="0" cy="-28" rx="16" ry="5" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'water_bottle':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-7" y="-38" width="14" height="10" rx="2" fill="#2563eb" stroke="${INK}" stroke-width="4"/>
        <path d="M-15 -14 L-9 -28 H9 L15 -14 V32 H-15 Z" fill="#bae6fd" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="-15" y="-2" width="30" height="16" fill="#0284c7" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'juice_box':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M8 -22 L18 -40 L26 -38" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <rect x="-18" y="-22" width="36" height="50" rx="5" fill="#fb923c" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="4" r="10" fill="#fde047" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'popcorn_bucket':
      return `<g transform="translate(${gx} ${gy})">
        <circle cx="-12" cy="-24" r="10" fill="#fef08a" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-30" r="11" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
        <circle cx="12" cy="-24" r="10" fill="#fef08a" stroke="${INK}" stroke-width="4"/>
        <polygon points="-24,-18 24,-18 18,28 -18,28" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M-10 -18 L-8 28 M6 -18 L5 28" stroke="#dc2626" stroke-width="7"/>
      </g>`;
    case 'birthday_cake':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="0" y="-36" width="6" height="16" fill="#38bdf8" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="3" cy="-42" rx="4" ry="7" fill="#fbbf24"/>
        <rect x="-28" y="-20" width="56" height="40" rx="6" fill="#fbcfe8" stroke="${INK}" stroke-width="5"/>
        <path d="M-28 -4 q10 10 20 0 q10 10 20 0 q8 10 16 0" fill="none" stroke="#f43f5e" stroke-width="6"/>
      </g>`;
    case 'cupcake':
      return `<g transform="translate(${gx} ${gy})">
        <circle cx="0" cy="-14" r="18" fill="#f472b6" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-30" r="5" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
        <polygon points="-18,-2 18,-2 13,22 -13,22" fill="#d97706" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'croissant':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-30 10 Q-16 -24 0 -22 Q16 -24 30 10 Q14 18 0 12 Q-14 18 -30 10 Z" fill="#f59e0b" stroke="${INK}" stroke-width="5"/>
        <path d="M-10 -18 L-6 12 M10 -18 L6 12" stroke="#b45309" stroke-width="4"/>
      </g>`;
    case 'banana':
      return `<g transform="translate(${gx} ${gy}) rotate(-20)">
        <path d="M-26 -14 Q0 32 30 -8 Q8 14 -26 -14 Z" fill="#facc15" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      </g>`;
    case 'apple':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M0 -22 L4 -32" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="10" cy="-26" rx="8" ry="4" fill="#22c55e" stroke="${INK}" stroke-width="3"/>
        <circle cx="0" cy="0" r="22" fill="#ef4444" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'chili_pepper':
      return `<g transform="translate(${gx} ${gy}) rotate(18)">
        <path d="M-6 -26 L-4 -36" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>
        <path d="M-10 -22 Q16 -12 8 30 Q-14 14 -10 -22 Z" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'teapot':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-34 0 L-18 -6 M20 -12 Q36 -12 32 8 Q28 16 18 14" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="0" cy="4" rx="22" ry="18" fill="#cbd5e1" stroke="${INK}" stroke-width="5"/>
        <rect x="-10" y="-20" width="20" height="8" rx="4" fill="#94a3b8" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'shisha_pipe':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-14,34 14,34 6,4 -6,4" fill="#38bdf8" stroke="${INK}" stroke-width="5"/>
        <rect x="-4" y="-34" width="8" height="38" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>
        <polygon points="-10,-44 10,-44 6,-34 -6,-34" fill="#b45309" stroke="${INK}" stroke-width="4"/>
        <path d="M6 -4 Q32 8 24 28" fill="none" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>
      </g>`;

    // 2. تقنية ومكتب (15)
    case 'tablet':
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <rect x="-32" y="-44" width="64" height="88" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <rect x="-25" y="-36" width="50" height="68" rx="4" fill="#38bdf8"/>
      </g>`;
    case 'smartwatch':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-10" y="-34" width="20" height="68" rx="4" fill="#334155" stroke="${INK}" stroke-width="4"/>
        <rect x="-16" y="-18" width="32" height="36" rx="8" fill="#0f172a" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="0" r="8" fill="#22c55e"/>
      </g>`;
    case 'game_controller':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-32 14 Q-36 -16 -12 -14 H12 Q36 -16 32 14 Q22 26 12 10 H-12 Q-22 26 -32 14 Z" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <circle cx="-16" cy="-2" r="5" fill="#94a3b8"/>
        <circle cx="14" cy="-5" r="3.5" fill="#22c55e"/>
        <circle cx="20" cy="1" r="3.5" fill="#ef4444"/>
      </g>`;
    case 'vr_headset':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-34" y="-18" width="68" height="36" rx="10" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <rect x="-26" y="-11" width="52" height="22" rx="6" fill="#0ea5e9" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'power_bank':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-18" y="-32" width="36" height="64" rx="7" fill="#0f172a" stroke="${INK}" stroke-width="5"/>
        <path d="M2 -14 L-6 2 H2 L-2 16 L8 -2 H0 Z" fill="#fde047"/>
      </g>`;
    case 'charger_cable':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-12" y="-32" width="24" height="22" rx="4" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <path d="M0 -10 C-14 8 18 14 -6 36" fill="none" stroke="#f8fafc" stroke-width="7" stroke-linecap="round"/>
      </g>`;
    case 'usb_drive':
      return `<g transform="translate(${gx} ${gy}) rotate(-18)">
        <rect x="-9" y="-34" width="18" height="16" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
        <rect x="-13" y="-18" width="26" height="44" rx="5" fill="#2563eb" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'calculator':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-22" y="-32" width="44" height="64" rx="6" fill="#475569" stroke="${INK}" stroke-width="5"/>
        <rect x="-15" y="-24" width="30" height="14" fill="#bbf7d0" stroke="${INK}" stroke-width="3"/>
        <rect x="-14" y="-2" width="12" height="10" fill="#e2e8f0"/>
        <rect x="2" y="-2" width="12" height="10" fill="#f97316"/>
        <rect x="-14" y="14" width="12" height="10" fill="#e2e8f0"/>
        <rect x="2" y="14" width="12" height="10" fill="#e2e8f0"/>
      </g>`;
    case 'stapler':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-28" y="8" width="56" height="10" rx="3" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <polygon points="-28,8 28,-12 28,2 -20,12" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'clipboard':
      return `<g transform="translate(${gx} ${gy}) rotate(-8)">
        <rect x="-26" y="-34" width="52" height="68" rx="6" fill="#b45309" stroke="${INK}" stroke-width="5"/>
        <rect x="-20" y="-24" width="40" height="50" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
        <rect x="-10" y="-40" width="20" height="10" rx="3" fill="#94a3b8" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'stamp_seal':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-10 -24 Q0 -40 10 -24 L6 6 H-6 Z" fill="#78350f" stroke="${INK}" stroke-width="5"/>
        <rect x="-22" y="6" width="44" height="12" rx="3" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'id_badge':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-26" y="-18" width="52" height="36" rx="5" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <circle cx="-12" cy="0" r="8" fill="#38bdf8" stroke="${INK}" stroke-width="3"/>
        <path d="M2 -6 h18 M2 4 h14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    case 'credit_card':
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <rect x="-32" y="-20" width="64" height="40" rx="6" fill="#1d4ed8" stroke="${INK}" stroke-width="5"/>
        <rect x="-32" y="-10" width="64" height="9" fill="#0f172a"/>
        <rect x="-22" y="4" width="14" height="10" rx="2" fill="#fbbf24"/>
      </g>`;
    case 'speaker_bt':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-24" y="-26" width="48" height="52" rx="10" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-6" r="11" fill="#38bdf8" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="14" r="6" fill="#94a3b8"/>
      </g>`;
    case 'ring_light': {
      const glow = 0.75 + Math.sin(t * 6) * 0.25;
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-4" y="22" width="8" height="30" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-6" r="28" fill="none" stroke="#fef08a" stroke-width="11" opacity="${glow}"/>
        <circle cx="0" cy="-6" r="28" fill="none" stroke="${INK}" stroke-width="3"/>
      </g>`;
    }

    // 3. طب وطوارئ (10)
    case 'bandage_roll':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-24" y="-12" width="48" height="24" rx="6" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <path d="M-8 -12 v24 M8 -12 v24" stroke="#cbd5e1" stroke-width="4"/>
        <path d="M-4 0 h8 M0 -4 v8" stroke="#ef4444" stroke-width="3"/>
      </g>`;
    case 'pill_bottle':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-14" y="-30" width="28" height="10" rx="3" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
        <rect x="-16" y="-20" width="32" height="46" rx="5" fill="#f97316" stroke="${INK}" stroke-width="5"/>
        <rect x="-14" y="-8" width="28" height="22" fill="#ffffff"/>
      </g>`;
    case 'crutch':
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <rect x="-16" y="-42" width="32" height="10" rx="4" fill="#94a3b8" stroke="${INK}" stroke-width="4"/>
        <path d="M-8 -32 L0 48 M8 -32 L0 48" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
        <rect x="-10" y="-4" width="20" height="7" rx="3" fill="#1e293b"/>
      </g>`;
    case 'ice_pack':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-24 0 Q-24 -22 0 -22 Q24 -22 24 0 Q24 22 0 22 Q-24 22 -24 0 Z" fill="#38bdf8" stroke="${INK}" stroke-width="5"/>
        <rect x="-8" y="-30" width="16" height="10" rx="3" fill="#e2e8f0" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'first_aid_kit':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-10 -22 v-8 h20 v8" fill="none" stroke="${INK}" stroke-width="5"/>
        <rect x="-30" y="-22" width="60" height="44" rx="7" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M-12 0 h24 M0 -12 v24" stroke="#dc2626" stroke-width="8" stroke-linecap="round"/>
      </g>`;
    case 'hot_water_bag':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-20" y="-20" width="40" height="48" rx="12" fill="#ef4444" stroke="${INK}" stroke-width="5"/>
        <polygon points="-10,-20 10,-20 14,-32 -14,-32" fill="#f87171" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'tooth_model':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-20 -18 Q-20 -30 -6 -24 Q0 -20 6 -24 Q20 -30 20 -18 Q22 4 14 28 Q8 28 0 12 Q-8 28 -14 28 Q-22 4 -20 -18 Z" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'toothbrush':
      return `<g transform="translate(${gx} ${gy}) rotate(-28)">
        <rect x="-36" y="-4" width="72" height="9" rx="4" fill="#38bdf8" stroke="${INK}" stroke-width="4"/>
        <rect x="14" y="-14" width="20" height="10" rx="2" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'eye_drops':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-5,-38 5,-38 10,-16 -10,-16" fill="#e2e8f0" stroke="${INK}" stroke-width="4"/>
        <rect x="-14" y="-16" width="28" height="42" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="4" r="7" fill="#0ea5e9"/>
      </g>`;
    case 'blood_pressure':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-24" y="-16" width="48" height="34" rx="6" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-28" r="12" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
        <path d="M0 -28 l6 -6" stroke="#dc2626" stroke-width="3"/>
      </g>`;

    // 4. سفر ومواصلات (10)
    case 'car_key_fob':
      return `<g transform="translate(${gx} ${gy}) rotate(-20)">
        <rect x="-14" y="-20" width="28" height="40" rx="7" fill="#111827" stroke="${INK}" stroke-width="5"/>
        <rect x="-4" y="20" width="8" height="24" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-6" r="4" fill="#ef4444"/>
        <circle cx="0" cy="6" r="4" fill="#22c55e"/>
      </g>`;
    case 'tire_wheel':
      return `<g transform="translate(${gx} ${gy})">
        <circle r="30" fill="#111827" stroke="${INK}" stroke-width="6"/>
        <circle r="14" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
        <circle r="5" fill="#475569"/>
      </g>`;
    case 'fuel_can':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M12 -24 L26 -38" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
        <rect x="-24" y="-22" width="48" height="52" rx="6" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
        <path d="M-12 -8 L12 16 M12 -8 L-12 16" stroke="#991b1b" stroke-width="5"/>
      </g>`;
    case 'warning_triangle':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="0,-32 32,24 -32,24" fill="#facc15" stroke="#dc2626" stroke-width="7" stroke-linejoin="round"/>
        <path d="M0 -10 v16" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="0" cy="14" r="3" fill="${INK}"/>
      </g>`;
    case 'compass':
      return `<g transform="translate(${gx} ${gy})">
        <circle r="24" fill="#fef3c7" stroke="#b45309" stroke-width="6"/>
        <polygon points="0,-16 6,0 0,16 -6,0" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'map_folded':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-32,-18 -10,-26 12,-16 32,-24 32,20 12,26 -10,18 -32,24" fill="#fde68a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-20 4 Q0 -12 20 8" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="5 4"/>
      </g>`;
    case 'boarding_pass':
      return `<g transform="translate(${gx} ${gy}) rotate(-12)">
        <rect x="-34" y="-18" width="68" height="36" rx="5" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <rect x="-34" y="-18" width="68" height="11" fill="#0284c7"/>
        <path d="M12 -4 v16 M20 -4 v16" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'suitcase_roller':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-8 -28 v-18 h16 v18" fill="none" stroke="#475569" stroke-width="5"/>
        <rect x="-24" y="-26" width="48" height="60" rx="8" fill="#0284c7" stroke="${INK}" stroke-width="5"/>
        <circle cx="-14" cy="38" r="6" fill="#1e293b"/>
        <circle cx="14" cy="38" r="6" fill="#1e293b"/>
      </g>`;
    case 'life_jacket':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-26" y="-26" width="52" height="52" rx="10" fill="#f97316" stroke="${INK}" stroke-width="5"/>
        <rect x="-26" y="4" width="52" height="10" fill="#1e293b"/>
        <path d="M0 -26 v52" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'anchor':
      return `<g transform="translate(${gx} ${gy})">
        <circle cx="0" cy="-28" r="7" fill="none" stroke="#475569" stroke-width="5"/>
        <path d="M0 -20 v48 M-16 -6 h32 M-24 14 Q0 38 24 14" fill="none" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
      </g>`;

    // 5. رياضة وموسيقى (12)
    case 'basketball':
      return `<g transform="translate(${gx} ${gy})">
        <circle r="24" fill="#ea580c" stroke="${INK}" stroke-width="5"/>
        <path d="M-24 0 h48 M0 -24 v48 M-16 -16 Q0 0 -16 16 M16 -16 Q0 0 16 16" fill="none" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'tennis_racket':
      return `<g transform="translate(${gx} ${gy}) rotate(-24)">
        <rect x="-4" y="12" width="8" height="32" rx="3" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="0" cy="-14" rx="20" ry="26" fill="none" stroke="#22c55e" stroke-width="7"/>
        <path d="M-14 -14 h28 M0 -36 v44 M-10 -28 v28 M10 -28 v28" stroke="#cbd5e1" stroke-width="2"/>
      </g>`;
    case 'boxing_glove':
      return `<g transform="translate(${gx} ${gy})">
        <ellipse cx="0" cy="-4" rx="26" ry="22" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
        <rect x="-16" y="14" width="32" height="14" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'whistle':
      return `<g transform="translate(${gx} ${gy})">
        <circle cx="0" cy="4" r="16" fill="#cbd5e1" stroke="${INK}" stroke-width="5"/>
        <rect x="6" y="-8" width="24" height="12" rx="3" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'gold_medal':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-14,-34 0,-8 14,-34" fill="#dc2626" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="10" r="20" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="10" r="11" fill="#f59e0b"/>
      </g>`;
    case 'skateboard':
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <rect x="-42" y="-7" width="84" height="12" rx="6" fill="#0ea5e9" stroke="${INK}" stroke-width="5"/>
        <circle cx="-24" cy="10" r="7" fill="#f43f5e" stroke="${INK}" stroke-width="3"/>
        <circle cx="24" cy="10" r="7" fill="#f43f5e" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'violin':
      return `<g transform="translate(${gx} ${gy}) rotate(-26)">
        <ellipse cx="-10" cy="12" rx="22" ry="18" fill="#b45309" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="6" cy="-4" rx="16" ry="14" fill="#b45309" stroke="${INK}" stroke-width="5"/>
        <rect x="14" y="-38" width="8" height="36" fill="#451a03" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'drum_tabla':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-24,-22 24,-22 14,0 20,26 -20,26 -14,0" fill="#b45309" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="-22" rx="24" ry="7" fill="#fef3c7" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'trumpet':
      return `<g transform="translate(${gx} ${gy}) rotate(-12)">
        <rect x="-30" y="-5" width="42" height="10" rx="3" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>
        <polygon points="10,-5 32,-18 32,18 10,5" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'electric_guitar':
      return `<g transform="translate(${gx} ${gy}) rotate(-30)">
        <polygon points="-32,12 -14,-10 14,10 -6,32" fill="#dc2626" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="-4" y="-44" width="8" height="44" fill="#78350f" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'yoga_mat':
      return `<g transform="translate(${gx} ${gy}) rotate(-14)">
        <rect x="-14" y="-34" width="28" height="68" rx="10" fill="#8b5cf6" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="-34" rx="14" ry="6" fill="#c4b5fd" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'jump_rope':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-24" y="-26" width="10" height="24" rx="4" fill="#ef4444" stroke="${INK}" stroke-width="4"/>
        <rect x="14" y="-26" width="10" height="24" rx="4" fill="#ef4444" stroke="${INK}" stroke-width="4"/>
        <path d="M-19 -2 Q0 42 19 -2" fill="none" stroke="#facc15" stroke-width="5"/>
      </g>`;

    // 6. منزل وأدوات ومهنة (18)
    case 'hammer':
      return `<g transform="translate(${gx} ${gy}) rotate(-24)">
        <rect x="-4" y="-12" width="9" height="52" rx="4" fill="#b45309" stroke="${INK}" stroke-width="4"/>
        <rect x="-22" y="-28" width="44" height="18" rx="4" fill="#64748b" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'screwdriver':
      return `<g transform="translate(${gx} ${gy}) rotate(-28)">
        <rect x="-8" y="2" width="16" height="30" rx="5" fill="#eab308" stroke="${INK}" stroke-width="5"/>
        <rect x="-3" y="-36" width="6" height="38" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'saw_tool':
      return `<g transform="translate(${gx} ${gy}) rotate(-15)">
        <polygon points="-36,-6 24,-14 24,8 -36,12" fill="#cbd5e1" stroke="${INK}" stroke-width="5"/>
        <rect x="20" y="-14" width="16" height="28" rx="4" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'paintbrush':
      return `<g transform="translate(${gx} ${gy}) rotate(-22)">
        <rect x="-5" y="-6" width="10" height="44" rx="4" fill="#d97706" stroke="${INK}" stroke-width="4"/>
        <rect x="-14" y="-32" width="28" height="26" rx="4" fill="#38bdf8" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'paint_bucket':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-22 -16 Q0 -42 22 -16" fill="none" stroke="${INK}" stroke-width="5"/>
        <polygon points="-24,-16 24,-16 20,26 -20,26" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <path d="M-24 -16 h48 v12 q-8 8 -14 0 q-8 10 -16 0 q-8 8 -18 -2 z" fill="#ec4899"/>
      </g>`;
    case 'plunger':
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <rect x="-4" y="-42" width="8" height="50" rx="3" fill="#d97706" stroke="${INK}" stroke-width="4"/>
        <path d="M-22 24 Q0 -4 22 24 Z" fill="#dc2626" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'spray_bottle':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-14,-8 14,-8 20,30 -20,30" fill="#38bdf8" stroke="${INK}" stroke-width="5"/>
        <path d="M-6 -8 v-14 h20 l6 6" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      </g>`;
    case 'mop_stick':
      return `<g transform="translate(${gx} ${gy}) rotate(-12)">
        <rect x="-4" y="-48" width="8" height="68" rx="3" fill="#94a3b8" stroke="${INK}" stroke-width="4"/>
        <path d="M-22 20 h44 l6 18 h-56 z" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'iron_press':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-20 -12 H16 L24 6 H-22 Z" fill="none" stroke="${INK}" stroke-width="6"/>
        <path d="M-28 20 L26 20 L18 -4 L-24 6 Z" fill="#38bdf8" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'hairdryer':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-18" y="4" width="14" height="28" rx="4" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <rect x="-24" y="-18" width="52" height="24" rx="10" fill="#ec4899" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'comb_brush':
      return `<g transform="translate(${gx} ${gy}) rotate(-20)">
        <rect x="-32" y="-12" width="64" height="12" rx="4" fill="#8b5cf6" stroke="${INK}" stroke-width="4"/>
        <path d="M-24 0 v14 M-14 0 v14 M-4 0 v14 M6 0 v14 M16 0 v14 M24 0 v14" stroke="#8b5cf6" stroke-width="4"/>
      </g>`;
    case 'hand_mirror':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-5" y="10" width="10" height="30" rx="4" fill="#f43f5e" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="0" cy="-12" rx="20" ry="24" fill="#bae6fd" stroke="#f43f5e" stroke-width="7"/>
      </g>`;
    case 'pillow':
      return `<g transform="translate(${gx} ${gy}) rotate(-8)">
        <rect x="-30" y="-20" width="60" height="40" rx="14" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'teddy_bear':
      return `<g transform="translate(${gx} ${gy})">
        <circle cx="-14" cy="-22" r="8" fill="#b45309" stroke="${INK}" stroke-width="4"/>
        <circle cx="14" cy="-22" r="8" fill="#b45309" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-12" r="16" fill="#d97706" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="16" rx="18" ry="20" fill="#d97706" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'watering_can':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M16 4 L34 -18" stroke="#22c55e" stroke-width="7" stroke-linecap="round"/>
        <rect x="-22" y="-14" width="38" height="36" rx="6" fill="#22c55e" stroke="${INK}" stroke-width="5"/>
        <path d="M-22 -8 Q-36 0 -22 14" fill="none" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'cooking_pot':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-28" y="-12" width="56" height="36" rx="6" fill="#94a3b8" stroke="${INK}" stroke-width="5"/>
        <path d="M-36 0 h8 M28 0 h8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <rect x="-30" y="-20" width="60" height="8" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'chef_knife':
      return `<g transform="translate(${gx} ${gy}) rotate(-26)">
        <rect x="-32" y="-5" width="24" height="11" rx="3" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <polygon points="-8,-10 38,-10 24,10 -8,10" fill="#e2e8f0" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'lantern_fanous': {
      const glow = 0.7 + Math.sin(t * 7) * 0.3;
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-14,-34 14,-34 22,-10 -22,-10" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>
        <polygon points="-22,-10 22,-10 14,22 -14,22" fill="#fde047" opacity="${glow}" stroke="${INK}" stroke-width="5"/>
        <polygon points="-14,22 14,22 20,34 -20,34" fill="#b45309" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }

    // 7. فلوس وأوراق وكوميديا ومغامرة (15)
    case 'gold_coin':
      return `<g transform="translate(${gx} ${gy})">
        <circle r="22" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <circle r="13" fill="none" stroke="#d97706" stroke-width="4"/>
      </g>`;
    case 'diamond_gem':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="-18,-18 18,-18 30,-2 0,28 -30,-2" fill="#38bdf8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-30 -2 H30 M-18 -18 L0 28 L18 -18" fill="none" stroke="#ffffff" stroke-width="3" opacity=".8"/>
      </g>`;
    case 'piggy_bank':
      return `<g transform="translate(${gx} ${gy})">
        <ellipse cx="0" cy="4" rx="28" ry="20" fill="#f472b6" stroke="${INK}" stroke-width="5"/>
        <rect x="-8" y="-18" width="16" height="6" rx="2" fill="#1e293b"/>
        <circle cx="-12" cy="0" r="3" fill="${INK}"/>
      </g>`;
    case 'receipt_bill':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-20" y="-36" width="40" height="74" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M-12 -20 h24 M-12 -6 h24 M-12 8 h16 M-12 22 h24" stroke="#64748b" stroke-width="4"/>
      </g>`;
    case 'contract_scroll':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-22" y="-32" width="44" height="64" rx="4" fill="#fef3c7" stroke="${INK}" stroke-width="5"/>
        <circle cx="10" cy="18" r="9" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
        <path d="M-14 -16 h28 M-14 -4 h28 M-14 8 h18" stroke="#78350f" stroke-width="4"/>
      </g>`;
    case 'graduation_cap':
      return `<g transform="translate(${gx} ${gy})">
        <polygon points="0,-24 38,-6 0,12 -38,-6" fill="#0f172a" stroke="${INK}" stroke-width="5"/>
        <rect x="-18" y="4" width="36" height="16" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <path d="M26 -2 v24" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    case 'diploma_scroll':
      return `<g transform="translate(${gx} ${gy}) rotate(-20)">
        <rect x="-32" y="-12" width="64" height="24" rx="8" fill="#fef3c7" stroke="${INK}" stroke-width="5"/>
        <rect x="-6" y="-14" width="12" height="28" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'wedding_ring':
      return `<g transform="translate(${gx} ${gy})">
        <circle r="18" fill="none" stroke="#fbbf24" stroke-width="8"/>
        <polygon points="0,-32 10,-20 0,-12 -10,-20" fill="#38bdf8" stroke="${INK}" stroke-width="3"/>
      </g>`;
    case 'handcuffs':
      return `<g transform="translate(${gx} ${gy})">
        <circle cx="-18" cy="4" r="15" fill="none" stroke="#94a3b8" stroke-width="7"/>
        <circle cx="18" cy="4" r="15" fill="none" stroke="#94a3b8" stroke-width="7"/>
        <path d="M-6 -6 h12" stroke="${INK}" stroke-width="5"/>
      </g>`;
    case 'police_baton':
      return `<g transform="translate(${gx} ${gy}) rotate(-26)">
        <rect x="-7" y="-44" width="14" height="88" rx="6" fill="#111827" stroke="${INK}" stroke-width="5"/>
        <path d="M7 10 h16" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
      </g>`;
    case 'stop_sign_hand':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-4" y="16" width="8" height="32" fill="#64748b" stroke="${INK}" stroke-width="4"/>
        <polygon points="-14,-28 14,-28 28,-14 28,14 14,28 -14,28 -28,14 -28,-14" fill="#dc2626" stroke="#ffffff" stroke-width="5"/>
      </g>`;
    case 'boxing_bell':
      return `<g transform="translate(${gx} ${gy})">
        <path d="M-24 14 Q-24 -18 0 -18 Q24 -18 24 14 Z" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <rect x="-28" y="14" width="56" height="10" rx="3" fill="#475569" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'laser_pointer':
      return `<g transform="translate(${gx} ${gy}) rotate(-12)">
        <line x1="22" y1="0" x2="110" y2="0" stroke="#ef4444" stroke-width="4" opacity=".85"/>
        <rect x="-24" y="-6" width="46" height="12" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
      </g>`;
    case 'alien_raygun':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-20" y="6" width="14" height="24" rx="4" fill="#7c3aed" stroke="${INK}" stroke-width="4"/>
        <polygon points="-24,-12 28,-4 28,6 -24,10" fill="#22c55e" stroke="${INK}" stroke-width="5"/>
        <circle cx="32" cy="1" r="6" fill="#fde047"/>
      </g>`;
    case 'pirate_hook':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-14" y="10" width="28" height="20" rx="5" fill="#78350f" stroke="${INK}" stroke-width="5"/>
        <path d="M0 10 C0 -26 24 -32 22 -8 C20 2 10 2 12 -8" fill="none" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round"/>
      </g>`;
    case 'pyramid_stone':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-34" y="-26" width="68" height="52" rx="6" fill="#d97706" stroke="${INK}" stroke-width="6"/>
        <path d="M-24 -10 h48 M-20 8 h40" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    case 'giant_club':
      return `<g transform="translate(${gx} ${gy}) rotate(-28)">
        <path d="M-10 38 L-18 -38 Q0 -52 18 -38 L10 38 Z" fill="#78350f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="-6" cy="-22" r="4" fill="#451a03"/>
        <circle cx="8" cy="-10" r="4" fill="#451a03"/>
      </g>`;
    case 'royal_scepter':
      return `<g transform="translate(${gx} ${gy}) rotate(-14)">
        <rect x="-5" y="-26" width="10" height="72" rx="4" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-34" r="14" fill="#0ea5e9" stroke="#fbbf24" stroke-width="5"/>
      </g>`;
    case 'sword_shield':
      return `<g transform="translate(${gx} ${gy})">
        <rect x="-4" y="-44" width="8" height="62" rx="2" fill="#cbd5e1" stroke="${INK}" stroke-width="5"/>
        <rect x="-14" y="8" width="28" height="8" rx="3" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>
        <path d="M6 -14 L30 -14 L30 12 Q18 28 6 12 Z" fill="#dc2626" stroke="#fbbf24" stroke-width="5"/>
      </g>`;
    case 'magic_staff': {
      const glowR = 14 + Math.sin(t * 7) * 4;
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <rect x="-5" y="-24" width="10" height="78" rx="4" fill="#581c87" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-34" r="${glowR}" fill="#a855f7" opacity="0.45"/>
        <circle cx="0" cy="-34" r="11" fill="#38bdf8" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'treasure_map':
      return `<g transform="translate(${gx} ${gy}) rotate(-8)">
        <rect x="-28" y="-20" width="56" height="40" rx="4" fill="#fde68a" stroke="${INK}" stroke-width="5"/>
        <path d="M-16 8 Q-4 -10 14 -6" fill="none" stroke="#92400e" stroke-width="4" stroke-dasharray="5 4"/>
        <path d="M10 -12 l12 12 M22 -12 l-12 12" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    case 'spell_book':
      return `<g transform="translate(${gx} ${gy}) rotate(-10)">
        <rect x="-24" y="-28" width="48" height="56" rx="6" fill="#4c1d95" stroke="${INK}" stroke-width="5"/>
        <polygon points="0,-12 4,-2 14,-2 6,4 9,14 0,8 -9,14 -6,4 -14,-2 -4,-2" fill="#fbbf24"/>
      </g>`;
    case 'torch_fire': {
      const flicker = Math.sin(t * 16) * 4;
      return `<g transform="translate(${gx} ${gy}) rotate(-12)">
        <rect x="-6" y="-8" width="12" height="52" rx="4" fill="#78350f" stroke="${INK}" stroke-width="5"/>
        <path d="M-14 -8 Q${flicker} -46 14 -8 Z" fill="#f97316" stroke="${INK}" stroke-width="4"/>
        <path d="M-7 -8 Q${flicker} -30 7 -8 Z" fill="#fde047"/>
      </g>`;
    }
    case 'dragon_egg':
      return `<g transform="translate(${gx} ${gy})">
        <ellipse cx="0" cy="0" rx="22" ry="30" fill="#16a34a" stroke="${INK}" stroke-width="6"/>
        <path d="M-14 -6 l10 -8 l8 10 l10 -6" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    case 'chisel_mallet':
      return `<g transform="translate(${gx} ${gy}) rotate(-20)">
        <rect x="-4" y="-8" width="8" height="44" rx="3" fill="#78350f" stroke="${INK}" stroke-width="4"/>
        <rect x="-18" y="-24" width="36" height="18" rx="4" fill="#94a3b8" stroke="${INK}" stroke-width="5"/>
      </g>`;
  }
}
