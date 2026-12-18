import type { SamplePreset } from '../types';

export const SUCKSI_SAMPLES: SamplePreset[] = [
  {
    id: 'neon-studio-desk',
    label: 'Neon Studio Desk',
    tag: 'Studio',
    description: 'Late-night creative desk with cyan/lime rim light and dark wood grain.',
    payload: {
      product_image_url:
        'https://images.unsplash.com/photo-1575224300306-1b8da36134ec?auto=format&fit=crop&w=900&q=80',
      scene_image_url:
        'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1200&q=80',
      product_description:
        'SUCKSI Electric Citrus energy lollipop in a matte black wrapper with neon lime lightning-bolt logo, bold white SUCKSI wordmark on front, glossy translucent yellow-green candy sphere on a crisp white stick, 28g single-serve pack.',
      brand_name: 'SUCKSI',
      mock_mode: true,
      scene_context_hint: 'neon studio desk setup',
    },
  },
  {
    id: 'gym-bench-session',
    label: 'Gym Bench Pre-Workout',
    tag: 'Athletic',
    description: 'Moody strength gym bench with overhead tungsten spotlight.',
    payload: {
      product_image_url:
        'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?auto=format&fit=crop&w=900&q=80',
      scene_image_url:
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
      product_description:
        'SUCKSI Berry Surge energy lollipop in metallic deep-purple foil wrapper with electric magenta typography, 100mg natural caffeine badge clearly visible, vibrant ruby-red candy head.',
      brand_name: 'SUCKSI',
      mock_mode: true,
      scene_context_hint: 'gym workout bench',
    },
  },
  {
    id: 'urban-skatepark-golden',
    label: 'Urban Skatepark',
    tag: 'Outdoor',
    description: 'Golden-hour concrete skate bowl with long directional shadows.',
    payload: {
      product_image_url:
        'https://images.unsplash.com/photo-1514517521153-1be72277b32f?auto=format&fit=crop&w=900&q=80',
      scene_image_url:
        'https://images.unsplash.com/photo-1547447134-cd3f5c716030?auto=format&fit=crop&w=1200&q=80',
      product_description:
        'SUCKSI Tropical Rush energy lollipop featuring a sleek matte-black pouch sleeve with acid-orange trim, high-contrast SUCKSI branding, and translucent mango-orange swirl lollipop.',
      brand_name: 'SUCKSI',
      mock_mode: true,
      scene_context_hint: 'urban skatepark golden hour',
    },
  },
];
