import { Product } from '../types';

export const products: Product[] = [
  {
    id: '1',
    name: 'Fresh Red Tomatoes',
    nameBn: 'তাজা লাল টমেটো',
    description: 'Organic farm-fresh red tomatoes, perfect for salads and cooking.',
    descriptionBn: 'অর্গানিক খামার-তাজা লাল টমেটো, সালাদ এবং রান্নার জন্য উপযুক্ত।',
    price: 60,
    category: 'Vegetables',
    image: 'https://picsum.photos/seed/tomato/600/400',
    video: 'https://www.w3schools.com/html/mov_bbb.mp4',
    unit: 'kg',
    unitBn: 'কেজি',
    reviews: [
      { id: 'r1', user: 'Rahim', rating: 5, comment: 'Very fresh!', date: '2024-03-20' },
      { id: 'r2', user: 'Karim', rating: 4, comment: 'Good quality.', date: '2024-03-21' }
    ]
  },
  {
    id: '2',
    name: 'Green Spinach',
    nameBn: 'সবুজ পালং শাক',
    description: 'Nutritious green spinach leaves, freshly harvested.',
    descriptionBn: 'পুষ্টিকর সবুজ পালং শাক, সদ্য কাটা।',
    price: 30,
    category: 'Vegetables',
    image: 'https://picsum.photos/seed/spinach/600/400',
    unit: 'bunch',
    unitBn: 'আঁটি',
    reviews: [
      { id: 'r3', user: 'Sultana', rating: 5, comment: 'Fresh and clean.', date: '2024-03-22' }
    ]
  },
  {
    id: '3',
    name: 'Aarong Dairy Milk',
    nameBn: 'আড়ং ডেইরি দুধ',
    description: 'Pure pasteurized liquid milk from Aarong Dairy.',
    descriptionBn: 'আড়ং ডেইরি থেকে বিশুদ্ধ পাস্তুরিত তরল দুধ।',
    price: 90,
    category: 'Ghee',
    image: 'https://picsum.photos/seed/milk/600/400',
    unit: 'liter',
    unitBn: 'লিটার',
    reviews: []
  },
  {
    id: '4',
    name: 'Premium Basmati Rice',
    nameBn: 'প্রিমিয়াম বাসমতি চাল',
    description: 'Long-grain aromatic basmati rice for special occasions.',
    descriptionBn: 'বিশেষ অনুষ্ঠানের জন্য লম্বা দানার সুগন্ধি বাসমতি চাল।',
    price: 180,
    category: 'Bakery',
    image: 'https://picsum.photos/seed/rice/600/400',
    unit: 'kg',
    unitBn: 'কেজি',
    reviews: [
      { id: 'r4', user: 'Anis', rating: 5, comment: 'Excellent aroma.', date: '2024-03-23' }
    ]
  },
  {
    id: '5',
    name: 'Fresh Bananas',
    nameBn: 'তাজা কলা',
    description: 'Sweet and ripe bananas, rich in potassium.',
    descriptionBn: 'মিষ্টি এবং পাকা কলা, পটাশিয়াম সমৃদ্ধ।',
    price: 80,
    category: 'Fruits',
    image: 'https://picsum.photos/seed/banana/600/400',
    unit: 'dozen',
    unitBn: 'ডজন',
    reviews: []
  },
  {
    id: '6',
    name: 'Chicken Breast',
    nameBn: 'মুরগির বুকের মাংস',
    description: 'Fresh and lean chicken breast, perfect for grilling.',
    descriptionBn: 'তাজা এবং চর্বিহীন মুরগির বুকের মাংস, গ্রিল করার জন্য উপযুক্ত।',
    price: 450,
    category: 'Meat',
    image: 'https://picsum.photos/seed/chicken/600/400',
    unit: 'kg',
    unitBn: 'কেজি',
    reviews: []
  }
];
