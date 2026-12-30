import type { MealType } from '../types'

export interface MealScheduleEntry {
  id: string
  status: 'open' | 'closed'
  mealType?: MealType
  nameEn: string
  nameTa: string
  /** 24h HH:mm in Asia/Kolkata */
  startTime: string
  /** 24h HH:mm in Asia/Kolkata */
  endTime: string
  timingLabelEn: string
  timingLabelTa: string
}

export const RESTAURANT_TIMEZONE = 'Asia/Kolkata'

export const mealSchedules: MealScheduleEntry[] = [
  {
    id: 'meal-breakfast',
    status: 'open',
    mealType: 'breakfast',
    nameEn: 'Breakfast',
    nameTa: 'காலை உணவு',
    startTime: '07:00',
    endTime: '11:00',
    timingLabelEn: '07:00 AM – 11:00 AM',
    timingLabelTa: 'காலை 07:00 – 11:00',
  },
  {
    id: 'meal-lunch',
    status: 'open',
    mealType: 'lunch',
    nameEn: 'Lunch',
    nameTa: 'மதிய உணவு',
    startTime: '11:00',
    endTime: '15:00',
    timingLabelEn: '11:00 AM – 03:00 PM',
    timingLabelTa: 'மதியம் 11:00 – 03:00',
  },
  {
    id: 'meal-closed-afternoon',
    status: 'closed',
    nameEn: 'Restaurant Closed',
    nameTa: 'உணவகம் மூடப்பட்டுள்ளது',
    startTime: '15:00',
    endTime: '18:00',
    timingLabelEn: '03:00 PM – 06:00 PM',
    timingLabelTa: 'மாலை 03:00 – 06:00',
  },
  {
    id: 'meal-dinner',
    status: 'open',
    mealType: 'dinner',
    nameEn: 'Dinner',
    nameTa: 'இரவு உணவு',
    startTime: '18:00',
    endTime: '22:00',
    timingLabelEn: '06:00 PM – 10:00 PM',
    timingLabelTa: 'இரவு 06:00 – 10:00',
  },
  {
    id: 'meal-closed-night',
    status: 'closed',
    nameEn: 'Restaurant Closed',
    nameTa: 'உணவகம் மூடப்பட்டுள்ளது',
    startTime: '22:00',
    endTime: '07:00',
    timingLabelEn: '10:00 PM – 07:00 AM',
    timingLabelTa: 'இரவு 10:00 – காலை 07:00',
  },
]
