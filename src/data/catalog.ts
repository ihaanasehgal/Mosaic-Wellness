import { CatalogProduct } from '../types';

export const PRODUCT_CATALOG: CatalogProduct[] = [
  {
    id: 'biotin-gummies-30',
    name: 'Biotin Hair Gummies – 30 Gummies',
    category: 'Supplements',
    shortDescription:
      'Daily chewable hair nutrition gummies formulated with biotin, multivitamins, and zinc in a 30-day starter pack.',
    usageGuidance:
      'Follow the serving guidance printed on your Be Bodywise pack. Add your own personal timing note in My Routine.',
    precautions: [
      'Check the ingredient list on the pack for potential allergens.',
      'Do not exceed the recommended serving size stated on the label.',
      'If you are pregnant, nursing, or taking medication, consult a healthcare professional before use.',
      'Store in a cool, dry place away from direct sunlight.'
    ],
    officialUrl: 'https://bebodywise.com/product/biotin-hair-gummies',
    visualType: 'gummies-30',
    imageUrl: '/assets/aistudio/image_f37b02e7.png',
    defaultSlots: ['morning'],
    isCoreOnboarding: true
  },
  {
    id: 'biotin-gummies-60',
    name: 'Biotin Hair Gummies – 60 Gummies',
    category: 'Supplements',
    shortDescription:
      '60-day supply jar of sugar-free, fiber-based Biotin Hair Skin Nails gummies designed for a consistent daily wellness habit.',
    usageGuidance:
      'Follow the serving guidance printed on your Be Bodywise jar. Record any personal meal-pairing reminders in My Routine.',
    precautions: [
      'Check the packaging label for full nutritional information and allergens.',
      'Do not exceed the daily serving size printed on the jar.',
      'Consult a healthcare professional if you have an existing medical condition or are pregnant or nursing.',
      'Keep the lid tightly sealed and out of reach of children.'
    ],
    officialUrl: 'https://bebodywise.com/product/biotin-hair-gummies',
    visualType: 'gummies-60',
    imageUrl: '/assets/aistudio/image_27916080.png',
    defaultSlots: ['morning'],
    isCoreOnboarding: true
  },
  {
    id: 'hair-growth-serum-50',
    name: 'Hair Growth Serum – 50 ml',
    category: 'Hair care',
    shortDescription:
      'Lightweight, non-sticky scalp serum with Rosemary, Redensyl, Aminexil, and Anagain in a 50 ml dropper bottle.',
    usageGuidance:
      'Refer to the directions printed on your bottle or carton for dropper quantity and scalp application timing.',
    precautions: [
      'For external use on the scalp only; avoid contact with eyes.',
      'Perform a small patch test before first use.',
      'Discontinue use and seek professional advice if redness, itching, or irritation occurs.',
      'Refer to your product packaging for full ingredients and storage notes.'
    ],
    officialUrl: 'https://bebodywise.com/product/hair-growth-serum',
    visualType: 'hair-serum',
    imageUrl: '/assets/aistudio/image_cb8f95ff.png',
    defaultSlots: ['evening'],
    isCoreOnboarding: true
  },
  {
    id: 'salicylic-body-wash',
    name: '2% Salicylic Acid Body Wash',
    category: 'Body care',
    shortDescription:
      'Exfoliating daily shower cleanser formulated with salicylic acid for smooth, refreshed body skin.',
    usageGuidance:
      'Follow the lather, rinse, and frequency instructions printed on your body wash bottle.',
    precautions: [
      'For external use only; avoid broken skin and contact with eyes.',
      'Patch test before first use, especially if your skin is sensitive to exfoliating acids.',
      'Follow with sun protection on exposed skin during the day as advised on the label.',
      'Stop using and consult a dermatologist if persistent dryness or irritation develops.'
    ],
    officialUrl: 'https://bebodywise.com/product/salicylic-acid-body-wash',
    visualType: 'body-wash',
    imageUrl: '/assets/aistudio/image_62d2e21e.png',
    defaultSlots: ['evening'],
    isCoreOnboarding: true
  },
  {
    id: 'salicylic-face-wash',
    name: '1% Salicylic Acid Face Wash',
    category: 'Skin care',
    shortDescription:
      'Gentle foaming facial cleanser (120 ml) formulated with 1% salicylic acid to support a clean, balanced skincare routine.',
    usageGuidance:
      'Follow the cleansing frequency and directions printed on your product packaging.',
    precautions: [
      'For external use only; rinse thoroughly if product enters eyes.',
      'Patch test before introducing into your regular skincare routine.',
      'Discontinue use and consult a healthcare professional if discomfort or irritation occurs.',
      'Refer to the product carton for full usage directions and ingredient disclosures.'
    ],
    officialUrl: 'https://bebodywise.com/product/salicylic-acid-face-wash',
    visualType: 'face-wash',
    imageUrl: '/assets/aistudio/image_ef40ab5a.png',
    defaultSlots: ['morning', 'evening'],
    isCoreOnboarding: true
  },
  {
    id: 'aha-bha-roll-on',
    name: '4% AHA BHA Underarm Roll On',
    category: 'Body care',
    shortDescription:
      'Alcohol-free, aluminium-free underarm roll-on designed to fit easily into a post-shower body care routine.',
    usageGuidance:
      'Follow the application instructions printed on your roll-on pack.',
    precautions: [
      'Do not apply on freshly shaved, irritated, or broken skin.',
      'Patch test before first use.',
      'Discontinue and consult a healthcare professional if irritation develops.'
    ],
    officialUrl: 'https://bebodywise.com/product/4-aha-bha-underarm-roll-on',
    visualType: 'roll-on',
    imageUrl: '/assets/products/roll_on_clean.jpg',
    defaultSlots: ['morning'],
    isCoreOnboarding: false
  },
  {
    id: 'body-sunscreen-spf50',
    name: 'De-Tan SPF 50+ Body Sunscreen Lotion',
    category: 'Skin care',
    shortDescription:
      'Lightweight everyday body sunscreen lotion with SPF 50+ formulated for comfortable daytime sun protection.',
    usageGuidance:
      'Follow the application and reapplication directions printed on your bottle before sun exposure.',
    precautions: [
      'For external use only; avoid direct contact with eyes.',
      'Patch test before first use if you have sensitive skin.',
      'Discontinue use and consult a dermatologist if irritation occurs.'
    ],
    officialUrl: 'https://bebodywise.com/product/body-sunscreen-lotion-with-spf-50',
    visualType: 'sunscreen',
    imageUrl: '/assets/products/sunscreen_spf50.png',
    defaultSlots: ['morning'],
    isCoreOnboarding: false
  },
  {
    id: 'zpto-anti-dandruff-shampoo',
    name: '1% ZPTO Anti-Dandruff Shampoo',
    category: 'Hair care',
    shortDescription:
      'Clarifying scalp cleanser formulated with 1% ZPTO designed for regular wash-day hair care routines.',
    usageGuidance:
      'Follow the wash frequency, lather time, and rinsing instructions printed on your shampoo bottle.',
    precautions: [
      'For external scalp use only; rinse thoroughly if shampoo enters eyes.',
      'Patch test before first use.',
      'Stop use and consult a healthcare professional if scalp irritation persists.'
    ],
    officialUrl: 'https://bebodywise.com/product/1-zpto-anti-dandruff-shampoo',
    visualType: 'shampoo',
    imageUrl: '/assets/products/zpto_shampoo.jpg',
    defaultSlots: ['morning'],
    isCoreOnboarding: false
  },
  {
    id: 'folli-advanced-roll-on',
    name: 'Folli Advanced+ Hair Growth Serum Roll On',
    category: 'Hair care',
    shortDescription:
      'Targeted scalp serum roll-on crafted for mess-free topical application along areas you want to focus on.',
    usageGuidance:
      'Use according to the directions printed on your carton and record your preferred timing in My Routine.',
    precautions: [
      'For external scalp use only; avoid contact with eyes.',
      'Patch test before first use.',
      'Discontinue and seek professional advice if redness or discomfort occurs.'
    ],
    officialUrl: 'https://bebodywise.com/product/folli-advanced-plus-hair-growth-serum',
    visualType: 'rosemary-serum',
    imageUrl: '/assets/products/folli_serum.jpg',
    defaultSlots: ['evening'],
    isCoreOnboarding: false
  }
];

export const WELLNESS_GOALS: {
  id: 'Hair care' | 'Skin care' | 'Body care' | 'Supplements';
  title: string;
  subtitle: string;
  accent: string;
  softBg: string;
}[] = [
  {
    id: 'Hair care',
    title: 'Hair care',
    subtitle: 'Scalp serums, washes & gentle everyday rituals',
    accent: '#76628C',
    softBg: '#F4F1F8'
  },
  {
    id: 'Skin care',
    title: 'Skin care',
    subtitle: 'Cleansers, sun protection & steady AM/PM habits',
    accent: '#359F91',
    softBg: '#EDF7F5'
  },
  {
    id: 'Body care',
    title: 'Body care',
    subtitle: 'Body washes, roll-ons & shower essentials',
    accent: '#6299BA',
    softBg: '#EFF5F9'
  },
  {
    id: 'Supplements',
    title: 'Supplements',
    subtitle: 'Daily gummies & easy-to-remember wellness boosts',
    accent: '#F39A2F',
    softBg: '#FEF6EB'
  }
];
