import type { DietaryType, FoodCategoryDefinition } from '../types'

export interface DietaryCardConfig {
  id: DietaryType
  nameEn: string
  nameTa: string
  taglineEn: string
  taglineTa: string
  image: string
}

export const dietaryCategoryCards: DietaryCardConfig[] = [
  {
    id: 'veg',
    nameEn: 'Veg',
    nameTa: 'சைவம்',
    taglineEn: 'Fresh vegetarian dishes & tiffin',
    taglineTa: 'புதிய சைவ உணவுகள் & டிபன்',
    image:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'non-veg',
    nameEn: 'Non-Veg',
    nameTa: 'அசைவம்',
    taglineEn: 'Biryani, chicken, mutton & grill',
    taglineTa: 'பிரியாணி, சிக்கன், மட்டன் & கிரில்',
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
  },
]

export const foodCategories: FoodCategoryDefinition[] = [
  {
    id: 'fcat-breakfast-veg',
    dietaryType: 'veg',
    mealTypes: ['breakfast'],
    nameEn: 'Breakfast – Veg',
    nameTa: 'காலை உணவு – சைவம்',
    sortOrder: 1,
  },
  {
    id: 'fcat-lunch-veg',
    dietaryType: 'veg',
    mealTypes: ['lunch'],
    nameEn: 'Veg Meals & Rice',
    nameTa: 'சைவ சாப்பாடு & சாதம்',
    sortOrder: 2,
  },
  {
    id: 'fcat-lunch-veg-sides',
    dietaryType: 'veg',
    mealTypes: ['lunch'],
    nameEn: 'Veg Side Dishes',
    nameTa: 'சைவ சைட் டிஷ்',
    sortOrder: 3,
  },
  {
    id: 'fcat-lunch-veg-biryani',
    dietaryType: 'veg',
    mealTypes: ['lunch'],
    nameEn: 'Veg Biryani',
    nameTa: 'சைவ பிரியாணி',
    sortOrder: 4,
  },
  {
    id: 'fcat-lunch-nonveg-biryani',
    dietaryType: 'non-veg',
    mealTypes: ['lunch'],
    nameEn: 'Non-Veg Biryani',
    nameTa: 'அசைவ பிரியாணி',
    sortOrder: 5,
  },
  {
    id: 'fcat-lunch-chicken',
    dietaryType: 'non-veg',
    mealTypes: ['lunch'],
    nameEn: 'Chicken Specialties',
    nameTa: 'சிக்கன் வகைகள்',
    sortOrder: 6,
  },
  {
    id: 'fcat-lunch-mutton',
    dietaryType: 'non-veg',
    mealTypes: ['lunch'],
    nameEn: 'Mutton Specialties',
    nameTa: 'மட்டன் வகைகள்',
    sortOrder: 7,
  },
  {
    id: 'fcat-lunch-rice-noodles',
    dietaryType: 'non-veg',
    mealTypes: ['lunch'],
    nameEn: 'Rice & Noodles',
    nameTa: 'ரைஸ் & நூடுல்ஸ்',
    sortOrder: 8,
  },
  {
    id: 'fcat-lunch-parotta',
    dietaryType: 'non-veg',
    mealTypes: ['lunch'],
    nameEn: 'Parotta',
    nameTa: 'பரோட்டா',
    sortOrder: 9,
  },
  {
    id: 'fcat-dinner-veg',
    dietaryType: 'veg',
    mealTypes: ['dinner'],
    nameEn: 'Dinner – Veg',
    nameTa: 'இரவு உணவு – சைவம்',
    sortOrder: 10,
  },
  {
    id: 'fcat-dinner-nonveg',
    dietaryType: 'non-veg',
    mealTypes: ['dinner'],
    nameEn: 'Dinner – Non-Veg',
    nameTa: 'இரவு உணவு – அசைவம்',
    sortOrder: 11,
  },
  {
    id: 'fcat-dinner-nonveg-biryani',
    dietaryType: 'non-veg',
    mealTypes: ['dinner'],
    nameEn: 'Non-Veg Biryani',
    nameTa: 'அசைவ பிரியாணி',
    sortOrder: 12,
  },
]
