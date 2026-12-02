import { MenuItem, SlotLoadLevel } from '../types/foodcourt';

export const STALLS: readonly string[] = [
  'South Tiffin',
  'Wok & Roll',
  'Sip & Snack',
] as const;

export const SLOT_CAPACITY = 10;

export const INITIAL_SLOT_BOOKINGS: number[] = [
  2, 3, 5, 7, 9, 10, 8, 6, 4, 3, 2, 1,
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    name: 'Masala Dosa',
    price: 60,
    prepMinutes: 8,
    isVeg: true,
    stallIndex: 0,
    stock: 12,
    outOfStock: false,
    description: 'Crisp fermented crepe stuffed with spiced potato masala, coconut chutney & sambar.',
    imageUrl: '/src/assets/images/dish_masala_dosa_1796149050769.jpg',
  },
  {
    id: 2,
    name: 'Idli Vada Set',
    price: 40,
    prepMinutes: 5,
    isVeg: true,
    stallIndex: 0,
    stock: 15,
    outOfStock: false,
    description: 'Two steamed rice cakes paired with a crisp lentil vada, sambar & fresh chutney.',
    imageUrl: '/src/assets/images/dish_idli_vada_1796149051202.jpg',
  },
  {
    id: 3,
    name: 'Veg Fried Rice',
    price: 80,
    prepMinutes: 10,
    isVeg: true,
    stallIndex: 1,
    stock: 10,
    outOfStock: false,
    description: 'High-flame wok-tossed rice with crunchy carrots, beans, spring onions & soy.',
    imageUrl: '/src/assets/images/dish_veg_fried_rice_1796149051117.jpg',
  },
  {
    id: 4,
    name: 'Chicken Roll',
    price: 90,
    prepMinutes: 9,
    isVeg: false,
    stallIndex: 1,
    stock: 8,
    outOfStock: false,
    description: 'Char-grilled spiced chicken, pickled onions & mint chutney wrapped in flaky paratha.',
    imageUrl: '/src/assets/images/dish_chicken_roll_1796149051427.jpg',
  },
  {
    id: 5,
    name: 'Egg Noodles',
    price: 85,
    prepMinutes: 10,
    isVeg: false,
    stallIndex: 1,
    stock: 4,
    outOfStock: false,
    description: 'Street-style hakka noodles tossed with scrambled egg, peppers & toasted garlic.',
    imageUrl: '/src/assets/images/dish_egg_noodles_1796149051508.jpg',
  },
  {
    id: 6,
    name: 'Filter Coffee',
    price: 20,
    prepMinutes: 2,
    isVeg: true,
    stallIndex: 2,
    stock: 30,
    outOfStock: false,
    description: 'Slow-brewed Chikmagalur decoction frothed with hot milk in a traditional tumbler.',
    imageUrl: '/src/assets/images/dish_filter_coffee_1796185146937.jpg',
    svgKey: 'filter_coffee',
  },
  {
    id: 7,
    name: 'Cold Coffee',
    price: 50,
    prepMinutes: 4,
    isVeg: true,
    stallIndex: 2,
    stock: 20,
    outOfStock: false,
    description: 'Chilled espresso blend shaken with creamy milk, ice & light cocoa dust.',
    imageUrl: '/src/assets/images/dish_cold_coffee_1796149052724.jpg',
  },
  {
    id: 8,
    name: 'Samosa (2)',
    price: 25,
    prepMinutes: 3,
    isVeg: true,
    stallIndex: 2,
    stock: 25,
    outOfStock: false,
    description: 'Two flaky golden pastry triangles filled with cumin-spiced potatoes & green peas.',
    imageUrl: '/src/assets/images/dish_samosa_plate_1796185148309.jpg',
    svgKey: 'samosa',
  },
  {
    id: 9,
    name: 'Lime Soda',
    price: 30,
    prepMinutes: 2,
    isVeg: true,
    stallIndex: 2,
    stock: 20,
    outOfStock: false,
    description: 'Fresh pressed key lime over sparkling chilled soda with roasted cumin & black salt.',
    imageUrl: '/src/assets/images/dish_lime_soda_1796185148282.jpg',
    svgKey: 'lime_soda',
  },
];

export function formatSlotLabel(index: number): string {
  const totalMinutes = 690 + index * 15; // Starts at 11:30
  const hour24 = Math.floor(totalMinutes / 60);
  const hour12 = hour24 > 12 ? hour24 - 12 : hour24;
  const mins = String(totalMinutes % 60).padStart(2, '0');
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  return `${hour12}:${mins} ${suffix}`;
}

export function formatSlotShort(index: number): string {
  const totalMinutes = 690 + index * 15;
  const hour24 = Math.floor(totalMinutes / 60);
  const hour12 = hour24 > 12 ? hour24 - 12 : hour24;
  const mins = String(totalMinutes % 60).padStart(2, '0');
  return `${hour12}:${mins}`;
}

export function getSlotLoadLevel(bookedCount: number): SlotLoadLevel {
  if (bookedCount >= SLOT_CAPACITY) return 'full';
  const ratio = bookedCount / SLOT_CAPACITY;
  if (ratio < 0.6) return 'low';
  if (ratio < 0.9) return 'busy';
  return 'almost_full';
}

export function getSlotEstimatedWait(bookedCount: number): number {
  return Math.round(bookedCount * 1.3) + 3;
}
