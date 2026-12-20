import type { PropType, SetType, SfxName, StickOutfitType, StickPoseName } from '../types/stickman.ts';

export type OutfitCategory =
  | 'كاجوال وأساسي'
  | 'عمل ومهن'
  | 'رياضة ومغامرة'
  | 'رسمي وسهرة'
  | 'تقليدي وفانتازيا';

export type SetCategory =
  | 'مناظر طبيعية وسماء'
  | 'مواصلات وشارع'
  | 'أماكن يومية'
  | 'محلات ومطاعم'
  | 'عمل وتعليم وصحة'
  | 'فعاليات ومغامرة وفانتازيا';

export type PropCategory =
  | 'طعام ومشروبات'
  | 'تقنية ومكتب'
  | 'طب وطوارئ'
  | 'سفر ومواصلات'
  | 'رياضة وموسيقى'
  | 'منزل وأدوات'
  | 'فلوس وأوراق'
  | 'كوميديا ومغامرة';

export type SfxCategory = 'نقرات وحركة' | 'تنبيه وكوميديا' | 'بيئة وأكشن';

export type PoseCategory =
  | 'حركة وتنقل'
  | 'تفاعل وحوار'
  | 'كوميديا ومشاعر'
  | 'عمل ومهن وحياة يومية'
  | 'رياضة وأكشن';

export const EXTRA_OUTFITS: Array<{
  value: StickOutfitType;
  label: string;
  defaultColor: string;
  category: OutfitCategory;
}> = [
  // عمل ومهن (10)
  { value: 'chef_double', label: 'بدلة شيف صفين زراير', defaultColor: '#dc2626', category: 'عمل ومهن' },
  { value: 'mechanic_overall', label: 'عفريتة ميكانيكي', defaultColor: '#1d4ed8', category: 'عمل ومهن' },
  { value: 'construction_vest', label: 'فيست مهندس عاكس', defaultColor: '#f97316', category: 'عمل ومهن' },
  { value: 'firefighter_suit', label: 'بدلة مطافي طوارئ', defaultColor: '#b91c1c', category: 'عمل ومهن' },
  { value: 'pilot_uniform', label: 'بدلة كابتن طيار', defaultColor: '#0f172a', category: 'عمل ومهن' },
  { value: 'judge_robe', label: 'روب ووشاح قاضي', defaultColor: '#111827', category: 'عمل ومهن' },
  { value: 'doctor_scrubs', label: 'سكراب طبي عمليات', defaultColor: '#0ea5e9', category: 'عمل ومهن' },
  { value: 'delivery_jacket', label: 'جاكيت دليفري عاكس', defaultColor: '#ea580c', category: 'عمل ومهن' },
  { value: 'barista_apron', label: 'مريلة باريستا جلد', defaultColor: '#78350f', category: 'عمل ومهن' },
  { value: 'graduation_gown', label: 'روب تخرج جامعي', defaultColor: '#1e1b4b', category: 'عمل ومهن' },
  // رياضة ومغامرة (7)
  { value: 'tracksuit', label: 'تريننج رياضي مخطط', defaultColor: '#2563eb', category: 'رياضة ومغامرة' },
  { value: 'karate_gi', label: 'بدلة كاراتيه بحزام', defaultColor: '#dc2626', category: 'رياضة ومغامرة' },
  { value: 'boxing_robe', label: 'روب ملاكمة ذهبي', defaultColor: '#991b1b', category: 'رياضة ومغامرة' },
  { value: 'swim_trunks', label: 'شورت بحر وسباحة', defaultColor: '#0284c7', category: 'رياضة ومغامرة' },
  { value: 'scuba_suit', label: 'بدلة غطس أعماق', defaultColor: '#0ea5e9', category: 'رياضة ومغامرة' },
  { value: 'astronaut_suit', label: 'بدلة رائد فضاء', defaultColor: '#3b82f6', category: 'رياضة ومغامرة' },
  { value: 'hiking_vest', label: 'فيست سفاري بجيوب', defaultColor: '#65a30d', category: 'رياضة ومغامرة' },
  // رسمي وسهرة (5)
  { value: 'tuxedo', label: 'بدلة سهرة تكسيدو', defaultColor: '#0f172a', category: 'رسمي وسهرة' },
  { value: 'trench_coat', label: 'بالطو محقق طويل', defaultColor: '#b45309', category: 'رسمي وسهرة' },
  { value: 'abaya_embroidered', label: 'عباية مطرزة بالذهبي', defaultColor: '#1e1b4b', category: 'رسمي وسهرة' },
  { value: 'evening_gown', label: 'فستان سهرة أنيق', defaultColor: '#be185d', category: 'رسمي وسهرة' },
  { value: 'sweater_vest', label: 'بلوفر كلاسيك بياقة', defaultColor: '#0f766e', category: 'رسمي وسهرة' },
  // تقليدي وفانتازيا + كاجوال (8)
  { value: 'saidi_galabeya', label: 'جلباب صعيدي بصديري', defaultColor: '#d97706', category: 'تقليدي وفانتازيا' },
  { value: 'pharaoh_tunic', label: 'زي فرعوني بياقة ذهب', defaultColor: '#0284c7', category: 'تقليدي وفانتازيا' },
  { value: 'pirate_coat', label: 'بالطو قراصنة', defaultColor: '#7f1d1d', category: 'تقليدي وفانتازيا' },
  { value: 'knight_armor', label: 'درع فارس حديدي', defaultColor: '#dc2626', category: 'تقليدي وفانتازيا' },
  { value: 'leather_jacket', label: 'جاكيت جلد شبابي', defaultColor: '#dc2626', category: 'كاجوال وأساسي' },
  { value: 'denim_jacket', label: 'جاكيت جينز أزرق', defaultColor: '#2563eb', category: 'كاجوال وأساسي' },
  { value: 'winter_puffer', label: 'جاكيت شتوي بامب', defaultColor: '#0ea5e9', category: 'كاجوال وأساسي' },
  { value: 'superhero_cape', label: 'زي بطل خارق بكاب', defaultColor: '#2563eb', category: 'تقليدي وفانتازيا' },
  { value: 'princess_gown', label: 'فستان أميرة ملكي بكشكشة', defaultColor: '#ec4899', category: 'تقليدي وفانتازيا' },
  { value: 'giant_fur', label: 'فرو عمالقة وحزام جلد', defaultColor: '#78350f', category: 'تقليدي وفانتازيا' },
  { value: 'dwarf_apron', label: 'درع ومريلة قزم حداد', defaultColor: '#b45309', category: 'تقليدي وفانتازيا' },
  { value: 'wizard_robe', label: 'عباءة ساحر بالنجوم', defaultColor: '#4c1d95', category: 'تقليدي وفانتازيا' },
  { value: 'pharaoh_royal', label: 'رداء فرعوني ملكي بالذهب', defaultColor: '#0284c7', category: 'تقليدي وفانتازيا' },
  { value: 'monster_scales', label: 'حراشف وحش وأشواك', defaultColor: '#15803d', category: 'تقليدي وفانتازيا' },
];

export const EXTRA_SETS: Array<{ value: SetType; label: string; category: SetCategory }> = [
  // عمل وتعليم وصحة
  { value: 'dentist_clinic', label: 'عيادة الأسنان', category: 'عمل وتعليم وصحة' },
  { value: 'courtroom', label: 'قاعة المحكمة', category: 'عمل وتعليم وصحة' },
  { value: 'tv_studio', label: 'استوديو تلفزيون (بث مباشر)', category: 'عمل وتعليم وصحة' },
  { value: 'bank_branch', label: 'فرع بنك وخدمة عملاء', category: 'عمل وتعليم وصحة' },
  { value: 'mechanic_garage', label: 'ورشة ميكانيكي', category: 'عمل وتعليم وصحة' },
  { value: 'library_quiet', label: 'مكتبة هادية ومذاكرة', category: 'عمل وتعليم وصحة' },
  { value: 'podcast_studio', label: 'استوديو بودكاست ومايك', category: 'عمل وتعليم وصحة' },
  { value: 'university_campus', label: 'حرم الجامعة', category: 'عمل وتعليم وصحة' },
  { value: 'graduation_stage', label: 'منصة حفل التخرج', category: 'عمل وتعليم وصحة' },
  { value: 'job_interview', label: 'غرفة إنترفيو شغل (HR)', category: 'عمل وتعليم وصحة' },
  { value: 'factory_floor', label: 'عنبر مصنع وخط إنتاج', category: 'عمل وتعليم وصحة' },
  { value: 'construction_site', label: 'موقع بناء وونش', category: 'عمل وتعليم وصحة' },
  { value: 'fire_station', label: 'نقطة المطافي والطوارئ', category: 'عمل وتعليم وصحة' },
  { value: 'sauna_spa', label: 'سونا وسبا وبخار', category: 'عمل وتعليم وصحة' },
  // مواصلات وشارع
  { value: 'car_wash', label: 'مغسلة سيارات ورغوة', category: 'مواصلات وشارع' },
  { value: 'gas_station', label: 'بنزينة ومحطة وقود', category: 'مواصلات وشارع' },
  { value: 'nile_boat_deck', label: 'فلوكة في وسط النيل', category: 'مواصلات وشارع' },
  { value: 'mosque_courtyard', label: 'ساحة مسجد ومئذنة', category: 'مواصلات وشارع' },
  // أماكن يومية (منزل)
  { value: 'elevator_stuck', label: 'أسانسير عطلان', category: 'أماكن يومية' },
  { value: 'barbecue_balcony', label: 'بلكونة شوي ودخان', category: 'أماكن يومية' },
  { value: 'laundry_balcony', label: 'بلكونة وحبل الغسيل', category: 'أماكن يومية' },
  { value: 'tea_balcony', label: 'بلكونة شاي وغروب', category: 'أماكن يومية' },
  { value: 'bathroom_mirror', label: 'حمام ومراية وحوض', category: 'أماكن يومية' },
  { value: 'hallway_stairs', label: 'سلم العمارة', category: 'أماكن يومية' },
  { value: 'roof_watertank', label: 'السطح وخزان المية', category: 'أماكن يومية' },
  // محلات ومطاعم
  { value: 'mall_escalator', label: 'سلم المول الكهربائي', category: 'محلات ومطاعم' },
  { value: 'jewelry_shop', label: 'محل مجوهرات وذهب', category: 'محلات ومطاعم' },
  { value: 'electronics_store', label: 'محل موبايلات وإلكترونيات', category: 'محلات ومطاعم' },
  { value: 'clothes_boutique', label: 'بوتيك ملابس وموضة', category: 'محلات ومطاعم' },
  { value: 'shoe_store', label: 'محل جزم ورياضة', category: 'محلات ومطاعم' },
  { value: 'icecream_shop', label: 'محل أيس كريم', category: 'محلات ومطاعم' },
  { value: 'shawarma_stand', label: 'مطعم وسيخ شاورما', category: 'محلات ومطاعم' },
  { value: 'ful_cart_morning', label: 'عربية فول وطعمية الصبح', category: 'محلات ومطاعم' },
  // مناظر طبيعية وسماء
  { value: 'camping_forest', label: 'تخييم في الغابة', category: 'مناظر طبيعية وسماء' },
  { value: 'snow_mountain', label: 'قمة جبل تلج', category: 'مناظر طبيعية وسماء' },
  { value: 'village_farm', label: 'غيط وريف وفلاحة', category: 'مناظر طبيعية وسماء' },
  { value: 'oasis_palm', label: 'واحة صحراء ونخل', category: 'مناظر طبيعية وسماء' },
  // فعاليات ومغامرة وفانتازيا
  { value: 'museum_hall', label: 'قاعة المتحف والآثار', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'wedding_street', label: 'فرح شعبي في الشارع', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'gaming_cyber', label: 'سايبر جيمنج وإضاءة RGB', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'amusement_park', label: 'مدينة ملاهي وعجلة دوارة', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'zoo_cage', label: 'حديقة الحيوانات', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'aquarium_tunnel', label: 'نفق الأكواريوم والأسماك', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'space_station', label: 'محطة فضاء وكواكب', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'submarine_inside', label: 'غواصة تحت البحر', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'pirate_ship', label: 'سفينة قراصنة في البحر', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'medieval_castle', label: 'قلعة تاريخية ومشاعل', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'circus_tent', label: 'خيمة السيرك', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'concert_stage', label: 'مسرح حفلات وأضواء', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'art_gallery', label: 'معرض لوحات وفن', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'pyramid_construction', label: 'ورشة بناء الأهرامات', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'pharaoh_palace', label: 'قصر الفرعون والذهب', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'giants_kingdom', label: 'مملكة العمالقة والصخور', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'dwarf_village', label: 'قرية الأقزام والمناجم', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'princess_tower', label: 'برج وقصر الأميرة', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'dragon_cavern', label: 'كهف التنين والوحش', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'enchanted_forest', label: 'الغابة المسحورة وبوابة الزمن', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'treasure_vault', label: 'خزنة الكنوز والأسرار', category: 'فعاليات ومغامرة وفانتازيا' },
];

export const EXTRA_PROPS: Array<{ value: PropType; label: string; category: PropCategory }> = [
  // طعام ومشروبات (20)
  { value: 'shawarma_wrap', label: 'سندوتش شاورما', category: 'طعام ومشروبات' },
  { value: 'falafel_sandwich', label: 'سندوتش طعمية', category: 'طعام ومشروبات' },
  { value: 'koshary_bowl', label: 'طبق كشري', category: 'طعام ومشروبات' },
  { value: 'watermelon_slice', label: 'شريحة بطيخ', category: 'طعام ومشروبات' },
  { value: 'mango_fruit', label: 'مانجا', category: 'طعام ومشروبات' },
  { value: 'donut', label: 'دوناتس', category: 'طعام ومشروبات' },
  { value: 'burger', label: 'سندوتش برجر', category: 'طعام ومشروبات' },
  { value: 'fries_box', label: 'علبة بطاطس مقلية', category: 'طعام ومشروبات' },
  { value: 'soda_can', label: 'كانز حاجة ساقعة', category: 'طعام ومشروبات' },
  { value: 'water_bottle', label: 'زجاجة مية', category: 'طعام ومشروبات' },
  { value: 'juice_box', label: 'علبة عصير بشاليموه', category: 'طعام ومشروبات' },
  { value: 'popcorn_bucket', label: 'جردل فشار سينما', category: 'طعام ومشروبات' },
  { value: 'birthday_cake', label: 'تورتة عيد ميلاد بشمعة', category: 'طعام ومشروبات' },
  { value: 'cupcake', label: 'كب كيك', category: 'طعام ومشروبات' },
  { value: 'croissant', label: 'كرواسون', category: 'طعام ومشروبات' },
  { value: 'banana', label: 'موزة', category: 'طعام ومشروبات' },
  { value: 'apple', label: 'تفاحة حمراء', category: 'طعام ومشروبات' },
  { value: 'chili_pepper', label: 'قرن شطة حامي', category: 'طعام ومشروبات' },
  { value: 'teapot', label: 'براد شاي', category: 'طعام ومشروبات' },
  { value: 'shisha_pipe', label: 'شيشة قهوة بلدي', category: 'طعام ومشروبات' },

  // تقنية ومكتب (15)
  { value: 'tablet', label: 'تابلت / آيباد', category: 'تقنية ومكتب' },
  { value: 'smartwatch', label: 'ساعة ذكية', category: 'تقنية ومكتب' },
  { value: 'game_controller', label: 'دراع بلايستيشن', category: 'تقنية ومكتب' },
  { value: 'vr_headset', label: 'نظارة واقع افتراضي VR', category: 'تقنية ومكتب' },
  { value: 'power_bank', label: 'باور بانك شحن', category: 'تقنية ومكتب' },
  { value: 'charger_cable', label: 'شاحن وسلك موبايل', category: 'تقنية ومكتب' },
  { value: 'usb_drive', label: 'فلاشة USB', category: 'تقنية ومكتب' },
  { value: 'calculator', label: 'آلة حاسبة', category: 'تقنية ومكتب' },
  { value: 'stapler', label: 'دباسة مكتب', category: 'تقنية ومكتب' },
  { value: 'clipboard', label: 'بورد أوراق وملاحظات', category: 'تقنية ومكتب' },
  { value: 'stamp_seal', label: 'ختم رسمي', category: 'تقنية ومكتب' },
  { value: 'id_badge', label: 'كارنيه / بطاقة تعريف', category: 'تقنية ومكتب' },
  { value: 'credit_card', label: 'فيزا / كارت بنك', category: 'تقنية ومكتب' },
  { value: 'speaker_bt', label: 'سماعة بلوتوث', category: 'تقنية ومكتب' },
  { value: 'ring_light', label: 'رينج لايت تصوير', category: 'تقنية ومكتب' },

  // طب وطوارئ (10)
  { value: 'bandage_roll', label: 'شاش ورباط طبي', category: 'طب وطوارئ' },
  { value: 'pill_bottle', label: 'علبة برشام ودواء', category: 'طب وطوارئ' },
  { value: 'crutch', label: 'عكاز طبي', category: 'طب وطوارئ' },
  { value: 'ice_pack', label: 'كمادة تلج', category: 'طب وطوارئ' },
  { value: 'first_aid_kit', label: 'شنطة إسعافات أولية', category: 'طب وطوارئ' },
  { value: 'hot_water_bag', label: 'قربة مية دافية', category: 'طب وطوارئ' },
  { value: 'tooth_model', label: 'نموذج ضرس وأسنان', category: 'طب وطوارئ' },
  { value: 'toothbrush', label: 'فرشة أسنان', category: 'طب وطوارئ' },
  { value: 'eye_drops', label: 'قطرة عين', category: 'طب وطوارئ' },
  { value: 'blood_pressure', label: 'جهاز قياس الضغط', category: 'طب وطوارئ' },

  // سفر ومواصلات (10)
  { value: 'car_key_fob', label: 'مفتاح عربية ريموت', category: 'سفر ومواصلات' },
  { value: 'tire_wheel', label: 'كاوتش عربية', category: 'سفر ومواصلات' },
  { value: 'fuel_can', label: 'جركن بنزين', category: 'سفر ومواصلات' },
  { value: 'warning_triangle', label: 'مثلث تحذير وعطل', category: 'سفر ومواصلات' },
  { value: 'compass', label: 'بوصلة اتجاهات', category: 'سفر ومواصلات' },
  { value: 'map_folded', label: 'خريطة ورقية', category: 'سفر ومواصلات' },
  { value: 'boarding_pass', label: 'بوردينج باس / تذكرة طيران', category: 'سفر ومواصلات' },
  { value: 'suitcase_roller', label: 'شنطة سفر بعجل', category: 'سفر ومواصلات' },
  { value: 'life_jacket', label: 'لايف جاكيت إنقاذ', category: 'سفر ومواصلات' },
  { value: 'anchor', label: 'هلب سفينة', category: 'سفر ومواصلات' },

  // رياضة وموسيقى (12)
  { value: 'basketball', label: 'كرة سلة', category: 'رياضة وموسيقى' },
  { value: 'tennis_racket', label: 'مضرب تنس', category: 'رياضة وموسيقى' },
  { value: 'boxing_glove', label: 'جوانتي ملاكمة', category: 'رياضة وموسيقى' },
  { value: 'whistle', label: 'صفارة حكم', category: 'رياضة وموسيقى' },
  { value: 'gold_medal', label: 'ميدالية ذهبية', category: 'رياضة وموسيقى' },
  { value: 'skateboard', label: 'سكيت بورد', category: 'رياضة وموسيقى' },
  { value: 'violin', label: 'كمانجة', category: 'رياضة وموسيقى' },
  { value: 'drum_tabla', label: 'طبلة بلدي', category: 'رياضة وموسيقى' },
  { value: 'trumpet', label: 'ترومبيت / بوق', category: 'رياضة وموسيقى' },
  { value: 'electric_guitar', label: 'جيتار كهربائي', category: 'رياضة وموسيقى' },
  { value: 'yoga_mat', label: 'سجادة يوجا', category: 'رياضة وموسيقى' },
  { value: 'jump_rope', label: 'حبل نط رياضي', category: 'رياضة وموسيقى' },

  // منزل وأدوات (18)
  { value: 'hammer', label: 'شاكوش', category: 'منزل وأدوات' },
  { value: 'screwdriver', label: 'مفك', category: 'منزل وأدوات' },
  { value: 'saw_tool', label: 'منشار نجارة', category: 'منزل وأدوات' },
  { value: 'paintbrush', label: 'فرشة دهان', category: 'منزل وأدوات' },
  { value: 'paint_bucket', label: 'جردل بوية', category: 'منزل وأدوات' },
  { value: 'plunger', label: 'سلاكة حوض', category: 'منزل وأدوات' },
  { value: 'spray_bottle', label: 'بخاخة منظف', category: 'منزل وأدوات' },
  { value: 'mop_stick', label: 'مساحة أرض', category: 'منزل وأدوات' },
  { value: 'iron_press', label: 'مكواة ملابس', category: 'منزل وأدوات' },
  { value: 'hairdryer', label: 'سيشوار شعر', category: 'منزل وأدوات' },
  { value: 'comb_brush', label: 'مشط وفرشة شعر', category: 'منزل وأدوات' },
  { value: 'hand_mirror', label: 'مراية يد', category: 'منزل وأدوات' },
  { value: 'pillow', label: 'مخدة نوم', category: 'منزل وأدوات' },
  { value: 'teddy_bear', label: 'دبدوب هدية', category: 'منزل وأدوات' },
  { value: 'watering_can', label: 'رشاش مية للزرع', category: 'منزل وأدوات' },
  { value: 'cooking_pot', label: 'حلة طبيخ', category: 'منزل وأدوات' },
  { value: 'chef_knife', label: 'سكينة مطبخ', category: 'منزل وأدوات' },
  { value: 'lantern_fanous', label: 'فانوس رمضان باليد', category: 'منزل وأدوات' },

  // فلوس وأوراق وكوميديا ومغامرة (15)
  { value: 'gold_coin', label: 'جنيه دهب', category: 'فلوس وأوراق' },
  { value: 'diamond_gem', label: 'ألماظة لامعة', category: 'فلوس وأوراق' },
  { value: 'piggy_bank', label: 'حصالة فلوس', category: 'فلوس وأوراق' },
  { value: 'receipt_bill', label: 'فاتورة طويلة وصدمة', category: 'فلوس وأوراق' },
  { value: 'contract_scroll', label: 'عقد بختم أحمر', category: 'فلوس وأوراق' },
  { value: 'graduation_cap', label: 'كاب تخرج', category: 'فلوس وأوراق' },
  { value: 'diploma_scroll', label: 'شهادة تخرج ملفوفة', category: 'فلوس وأوراق' },
  { value: 'wedding_ring', label: 'دبلة وخاتم خطوبة', category: 'كوميديا ومغامرة' },
  { value: 'handcuffs', label: 'كلابشات شرطة', category: 'كوميديا ومغامرة' },
  { value: 'police_baton', label: 'عصاية مرور / أمن', category: 'كوميديا ومغامرة' },
  { value: 'stop_sign_hand', label: 'علامة قف حمراء', category: 'كوميديا ومغامرة' },
  { value: 'boxing_bell', label: 'جرس حلبة ومطعم', category: 'كوميديا ومغامرة' },
  { value: 'laser_pointer', label: 'ليزر عرض وتأشير', category: 'كوميديا ومغامرة' },
  { value: 'alien_raygun', label: 'مسدس ليزر فضائي', category: 'كوميديا ومغامرة' },
  { value: 'pirate_hook', label: 'خطاف قراصنة', category: 'كوميديا ومغامرة' },
  { value: 'pyramid_stone', label: 'حجر هرم ضخم', category: 'كوميديا ومغامرة' },
  { value: 'giant_club', label: 'هراوة عملاق خشبية', category: 'كوميديا ومغامرة' },
  { value: 'royal_scepter', label: 'صولجان فرعوني / ملكي', category: 'كوميديا ومغامرة' },
  { value: 'sword_shield', label: 'سيف ودرع فارس', category: 'كوميديا ومغامرة' },
  { value: 'magic_staff', label: 'عصا ساحر متوهجة', category: 'كوميديا ومغامرة' },
  { value: 'treasure_map', label: 'خريطة كنز قديمة', category: 'كوميديا ومغامرة' },
  { value: 'spell_book', label: 'كتاب تعاويذ مسحور', category: 'كوميديا ومغامرة' },
  { value: 'torch_fire', label: 'شعلة نار مضيئة', category: 'كوميديا ومغامرة' },
  { value: 'dragon_egg', label: 'بيضة تنين ملونة', category: 'كوميديا ومغامرة' },
  { value: 'chisel_mallet', label: 'إزميل ومطرقة نحت', category: 'منزل وأدوات' },
];

export const SFX_CATALOG: Array<{ value: SfxName; label: string; category: SfxCategory }> = [
  { value: 'pop', label: 'فرقعة بوب (pop)', category: 'نقرات وحركة' },
  { value: 'tap', label: 'نقرة خفيفة (tap)', category: 'نقرات وحركة' },
  { value: 'tick', label: 'تكة ساعة (tick)', category: 'نقرات وحركة' },
  { value: 'whoosh', label: 'هواء سريع / حركة (whoosh)', category: 'نقرات وحركة' },
  { value: 'thud', label: 'خبطة مكتومة (thud)', category: 'نقرات وحركة' },
  { value: 'clink', label: 'رنة كوباية / معدن (clink)', category: 'نقرات وحركة' },
  { value: 'boing', label: 'نطة كرتون (boing)', category: 'تنبيه وكوميديا' },
  { value: 'ding', label: 'رنة تنبيه / فكرة (ding)', category: 'تنبيه وكوميديا' },
  { value: 'alarm', label: 'جرس منبه مزعج (alarm)', category: 'تنبيه وكوميديا' },
  { value: 'buzz', label: 'طنة خطأ (buzz)', category: 'تنبيه وكوميديا' },
  { value: 'gasp', label: 'شهقة صدمة (gasp)', category: 'تنبيه وكوميديا' },
  { value: 'snore', label: 'شخير نوم (snore)', category: 'تنبيه وكوميديا' },
  { value: 'cash_register', label: 'كاشير وفلوس (cash_register)', category: 'تنبيه وكوميديا' },
  { value: 'applause', label: 'تصفيق جمهور (applause)', category: 'تنبيه وكوميديا' },
  { value: 'riser', label: 'تصاعد توتر (riser)', category: 'بيئة وأكشن' },
  { value: 'heartbeat', label: 'دقات قلب (heartbeat)', category: 'بيئة وأكشن' },
  { value: 'scratch', label: 'توقف درامي / سكراتش (scratch)', category: 'بيئة وأكشن' },
  { value: 'sting', label: 'نهاية درامية (sting)', category: 'بيئة وأكشن' },
  { value: 'car_horn', label: 'كلاكس عربية وميكروباص (car_horn)', category: 'بيئة وأكشن' },
  { value: 'splash', label: 'طرطشة مية (splash)', category: 'بيئة وأكشن' },
  { value: 'laser_zap', label: 'شعاع ليزر فضائي (laser_zap)', category: 'بيئة وأكشن' },
];

export const POSE_CATALOG: Array<{ value: StickPoseName; label: string; category: PoseCategory }> = [
  // حركة وتنقل (15)
  { value: 'stand', label: 'وقوف ثابت (stand)', category: 'حركة وتنقل' },
  { value: 'walk', label: 'مشي عادي (walk)', category: 'حركة وتنقل' },
  { value: 'run', label: 'جري سريع (run)', category: 'حركة وتنقل' },
  { value: 'jump', label: 'نطة للأعلى (jump)', category: 'حركة وتنقل' },
  { value: 'fall', label: 'وقوع / سقوط مفاجئ (fall)', category: 'حركة وتنقل' },
  { value: 'sneak', label: 'تسلل ومشي بحذر (sneak)', category: 'حركة وتنقل' },
  { value: 'march', label: 'مشي عسكري ثابت (march)', category: 'حركة وتنقل' },
  { value: 'skip', label: 'نطة فرح وخفة (skip)', category: 'حركة وتنقل' },
  { value: 'limp', label: 'عرج ومشي بتعب (limp)', category: 'حركة وتنقل' },
  { value: 'crawl', label: 'زحف على الأرض (crawl)', category: 'حركة وتنقل' },
  { value: 'moonwalk', label: 'مشية القمر للخلف (moonwalk)', category: 'حركة وتنقل' },
  { value: 'sprint', label: 'جري صاروخي أقصى سرعة (sprint)', category: 'حركة وتنقل' },
  { value: 'tiptoe', label: 'مشي على طراطيف الصوابع (tiptoe)', category: 'حركة وتنقل' },
  { value: 'trip', label: 'تكعبل وسقوط للأمام (trip)', category: 'حركة وتنقل' },
  { value: 'slide', label: 'زحلقة احتفالية على الركب (slide)', category: 'حركة وتنقل' },

  // تفاعل وحوار (19)
  { value: 'wave', label: 'تلويح باليد / سلام (wave)', category: 'تفاعل وحوار' },
  { value: 'give', label: 'تقديم / مناولة غرض (give)', category: 'تفاعل وحوار' },
  { value: 'point', label: 'إشارة بالأصبع (point)', category: 'تفاعل وحوار' },
  { value: 'shrug', label: 'هز الكتفين / معرفش (shrug)', category: 'تفاعل وحوار' },
  { value: 'clap', label: 'تصفيق بحماس (clap)', category: 'تفاعل وحوار' },
  { value: 'thumbsUp', label: 'لايك وإعجاب 👍 (thumbsUp)', category: 'تفاعل وحوار' },
  { value: 'salute', label: 'تحية عسكرية / رسمية (salute)', category: 'تفاعل وحوار' },
  { value: 'handshake', label: 'مصافحة وسلام باليد (handshake)', category: 'تفاعل وحوار' },
  { value: 'hug', label: 'حضن وفتح الذراعين (hug)', category: 'تفاعل وحوار' },
  { value: 'highFive', label: 'كفك / هاي فايف (highFive)', category: 'تفاعل وحوار' },
  { value: 'whisper', label: 'همس وسر في الأذن (whisper)', category: 'تفاعل وحوار' },
  { value: 'shush', label: 'هشش / إشارة صمت (shush)', category: 'تفاعل وحوار' },
  { value: 'crossArms', label: 'تكتيف الذراعين (crossArms)', category: 'تفاعل وحوار' },
  { value: 'handsOnHips', label: 'الوقوف واليدان في الوسط (handsOnHips)', category: 'تفاعل وحوار' },
  { value: 'beckon', label: 'تعالى هنا / إشارة استدعاء (beckon)', category: 'تفاعل وحوار' },
  { value: 'plead', label: 'توسل ورجاء باليدين (plead)', category: 'تفاعل وحوار' },
  { value: 'bow', label: 'انحناء احترام ومسرح (bow)', category: 'تفاعل وحوار' },
  { value: 'cheer', label: 'تشجيع وهتاف بحماس (cheer)', category: 'تفاعل وحوار' },
  { value: 'reject', label: 'رفض قاطع باليدين (reject)', category: 'تفاعل وحوار' },

  // كوميديا ومشاعر (19)
  { value: 'armsUp', label: 'رفع الذراعين عالياً (armsUp)', category: 'كوميديا ومشاعر' },
  { value: 'facepalm', label: 'ضربة كف على الجبهة (facepalm)', category: 'كوميديا ومشاعر' },
  { value: 'think', label: 'تفكير واليد على الدقن (think)', category: 'كوميديا ومشاعر' },
  { value: 'shock', label: 'صدمة ورعب شديد (shock)', category: 'كوميديا ومشاعر' },
  { value: 'headGrab', label: 'مسك الرأس من الذهول (headGrab)', category: 'كوميديا ومشاعر' },
  { value: 'slump', label: 'إحباط وانحناء (slump)', category: 'كوميديا ومشاعر' },
  { value: 'laughHard', label: 'ضحك هستيري شديد (laughHard)', category: 'كوميديا ومشاعر' },
  { value: 'crySob', label: 'بكاء ومسح الدموع (crySob)', category: 'كوميديا ومشاعر' },
  { value: 'faint', label: 'إغماء وسقوط كامل (faint)', category: 'كوميديا ومشاعر' },
  { value: 'dizzySway', label: 'ترنح ودوخة ودوران (dizzySway)', category: 'كوميديا ومشاعر' },
  { value: 'cower', label: 'خوف وحماية الرأس (cower)', category: 'كوميديا ومشاعر' },
  { value: 'yawn', label: 'تثاؤب وتمطّع الصباح (yawn)', category: 'كوميديا ومشاعر' },
  { value: 'sneeze', label: 'عطسة قوية مفاجئة (sneeze)', category: 'كوميديا ومشاعر' },
  { value: 'shiver', label: 'رعشة من البرد أو الخوف (shiver)', category: 'كوميديا ومشاعر' },
  { value: 'angryStomp', label: 'دبدبة غضب بالأرجل (angryStomp)', category: 'كوميديا ومشاعر' },
  { value: 'victoryDance', label: 'رقصة فوز واحتفال (victoryDance)', category: 'كوميديا ومشاعر' },
  { value: 'dab', label: 'حركة داب احتفالية (dab)', category: 'كوميديا ومشاعر' },
  { value: 'dramaticKneel', label: 'ركوع درامي للسماء (dramaticKneel)', category: 'كوميديا ومشاعر' },
  { value: 'mindBlown', label: 'انفجار دماغ من الصدمة (mindBlown)', category: 'كوميديا ومشاعر' },

  // عمل ومهن وحياة يومية (16)
  { value: 'sit', label: 'جلوس على كرسي (sit)', category: 'عمل ومهن وحياة يومية' },
  { value: 'sitFloor', label: 'قعدة على الأرض (sitFloor)', category: 'عمل ومهن وحياة يومية' },
  { value: 'lie', label: 'استلقاء / نوم على السرير (lie)', category: 'عمل ومهن وحياة يومية' },
  { value: 'drive', label: 'قيادة عربية ومسك دركسيون (drive)', category: 'عمل ومهن وحياة يومية' },
  { value: 'phone', label: 'مسك الموبايل وتصفح (phone)', category: 'عمل ومهن وحياة يومية' },
  { value: 'eat', label: 'أكل ومضغ (eat)', category: 'عمل ومهن وحياة يومية' },
  { value: 'typeFast', label: 'كتابة سريعة على كيبورد (typeFast)', category: 'عمل ومهن وحياة يومية' },
  { value: 'holdRail', label: 'تعلّق بمقبض المترو/الأتوبيس (holdRail)', category: 'عمل ومهن وحياة يومية' },
  { value: 'cookStir', label: 'طبخ وتقليب الطاسة (cookStir)', category: 'عمل ومهن وحياة يومية' },
  { value: 'sweep', label: 'كنس وتنظيف بالمقشة (sweep)', category: 'عمل ومهن وحياة يومية' },
  { value: 'carryHeavy', label: 'شيل حمولة تقيلة (carryHeavy)', category: 'عمل ومهن وحياة يومية' },
  { value: 'readBook', label: 'قراءة كتاب أو ورقة (readBook)', category: 'عمل ومهن وحياة يومية' },
  { value: 'selfie', label: 'تصوير سيلفي بالموبايل (selfie)', category: 'عمل ومهن وحياة يومية' },
  { value: 'drinkCup', label: 'شرب شاي أو قهوة (drinkCup)', category: 'عمل ومهن وحياة يومية' },
  { value: 'writeNotes', label: 'كتابة ومذاكرة سريعة (writeNotes)', category: 'عمل ومهن وحياة يومية' },
  { value: 'checkWatch', label: 'بصة في الساعة باستعجال (checkWatch)', category: 'عمل ومهن وحياة يومية' },

  // رياضة وأكشن (6)
  { value: 'kick', label: 'شوطة كورة / ركلة (kick)', category: 'رياضة وأكشن' },
  { value: 'punch', label: 'لكمة ملاكمة سريعة (punch)', category: 'رياضة وأكشن' },
  { value: 'blockGuard', label: 'وقفة دفاع وحماية (blockGuard)', category: 'رياضة وأكشن' },
  { value: 'liftWeights', label: 'رفع أثقال ودمبل (liftWeights)', category: 'رياضة وأكشن' },
  { value: 'swim', label: 'سباحة وعوم حرة (swim)', category: 'رياضة وأكشن' },
  { value: 'yogaTree', label: 'توازن يوجا على رجل واحدة (yogaTree)', category: 'رياضة وأكشن' },
];

