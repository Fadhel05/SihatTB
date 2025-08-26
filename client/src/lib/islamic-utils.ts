// Islamic utility functions for prayer times and calendar

export interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface IslamicDate {
  day: number;
  month: string;
  year: number;
  monthNumber: number;
}

// Islamic months in Indonesian
const ISLAMIC_MONTHS = [
  'Muharram', 'Safar', 'Rabiul Awwal', 'Rabiul Akhir',
  'Jumadil Awwal', 'Jumadil Akhir', 'Rajab', 'Syaban',
  'Ramadan', 'Syawal', 'Dzulqaidah', 'Dzulhijjah'
];

// Prayer names in Indonesian
export const PRAYER_NAMES = {
  fajr: 'Subuh',
  dhuhr: 'Dzuhur', 
  asr: 'Ashar',
  maghrib: 'Maghrib',
  isha: 'Isya'
};

/**
 * Calculate prayer times for Jakarta, Indonesia
 * This is a simplified calculation - in production, use a proper Islamic calendar library
 */
export function calculatePrayerTimes(date: Date = new Date()): PrayerTimes {
  // Simplified prayer times for Jakarta (UTC+7)
  // In production, use accurate calculation based on location
  return {
    fajr: '04:45',
    dhuhr: '12:15',
    asr: '15:30', 
    maghrib: '18:10',
    isha: '19:25'
  };
}

/**
 * Get the next prayer time from current time
 */
export function getNextPrayer(prayerTimes: PrayerTimes, currentTime: Date = new Date()): {
  name: keyof PrayerTimes;
  time: string;
  arabicName: string;
} {
  const current = `${currentTime.getHours().toString().padStart(2, '0')}:${currentTime.getMinutes().toString().padStart(2, '0')}`;
  
  const prayers: Array<{name: keyof PrayerTimes, time: string, arabicName: string}> = [
    { name: 'fajr', time: prayerTimes.fajr, arabicName: 'الفجر' },
    { name: 'dhuhr', time: prayerTimes.dhuhr, arabicName: 'الظهر' },
    { name: 'asr', time: prayerTimes.asr, arabicName: 'العصر' },
    { name: 'maghrib', time: prayerTimes.maghrib, arabicName: 'المغرب' },
    { name: 'isha', time: prayerTimes.isha, arabicName: 'العشاء' }
  ];
  
  for (const prayer of prayers) {
    if (prayer.time > current) {
      return prayer;
    }
  }
  
  // If all prayers have passed, return tomorrow's Fajr
  return { name: 'fajr', time: prayerTimes.fajr, arabicName: 'الفجر' };
}

/**
 * Convert Gregorian date to approximate Islamic date
 * This is a simplified conversion - use a proper Islamic calendar library for accuracy
 */
export function toIslamicDate(gregorianDate: Date = new Date()): IslamicDate {
  // Simplified Islamic date calculation
  // Islamic calendar started on July 16, 622 CE (Gregorian)
  const islamicEpoch = new Date(622, 6, 16);
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysSinceEpoch = Math.floor((gregorianDate.getTime() - islamicEpoch.getTime()) / msPerDay);
  
  // Islamic year is approximately 354.37 days
  const islamicYear = Math.floor(daysSinceEpoch / 354.37) + 1;
  const dayInYear = daysSinceEpoch % 354;
  const monthInYear = Math.floor(dayInYear / 29.5); // Approximate month length
  const dayInMonth = Math.floor(dayInYear % 29.5) + 1;
  
  return {
    day: dayInMonth,
    month: ISLAMIC_MONTHS[monthInYear] || ISLAMIC_MONTHS[0],
    year: islamicYear,
    monthNumber: monthInYear + 1
  };
}

/**
 * Get Islamic motivational content based on time or context
 */
export function getIslamicMotivation(context: 'medication' | 'healing' | 'morning' | 'evening'): {
  arabic: string;
  translation: string;
  source: string;
} {
  const motivations = {
    medication: {
      arabic: 'وَقُل رَّبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ وَاجْعَل لِّي مِن لَّدُنكَ سُلْطَانًا نَّصِيرًا',
      translation: 'Dan katakanlah: "Ya Tuhanku, masukkan aku secara masuk yang benar dan keluarkan aku secara keluar yang benar dan berikanlah kepadaku dari sisi-Mu kekuasaan yang menolong"',
      source: 'QS. Al-Isra: 80'
    },
    healing: {
      arabic: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ',
      translation: 'Dan apabila aku sakit, Dialah yang menyembuhkan aku',
      source: 'QS. Ash-Shuara: 80'
    },
    morning: {
      arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      translation: 'Kami memasuki waktu pagi dan kerajaan milik Allah, Tuhan semesta alam',
      source: 'Dzikir Pagi'
    },
    evening: {
      arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      translation: 'Kami memasuki waktu petang dan kerajaan milik Allah, Tuhan semesta alam',
      source: 'Dzikir Petang'
    }
  };
  
  return motivations[context];
}

/**
 * Check if current time is suitable for certain activities based on Islamic guidance
 */
export function getIslamicTimeGuidance(currentTime: Date = new Date()): {
  isGoodTimeForMedication: boolean;
  isGoodTimeForDua: boolean;
  specialTime?: string;
  guidance: string;
} {
  const hour = currentTime.getHours();
  const prayerTimes = calculatePrayerTimes(currentTime);
  
  // Check if it's near prayer time (within 30 minutes before)
  const currentTimeStr = `${hour.toString().padStart(2, '0')}:${currentTime.getMinutes().toString().padStart(2, '0')}`;
  
  let isNearPrayer = false;
  let nextPrayer = '';
  
  Object.entries(prayerTimes).forEach(([prayer, time]) => {
    const [prayerHour, prayerMin] = time.split(':').map(Number);
    const prayerTime = new Date(currentTime);
    prayerTime.setHours(prayerHour, prayerMin, 0, 0);
    
    const timeDiff = (prayerTime.getTime() - currentTime.getTime()) / (1000 * 60);
    if (timeDiff > 0 && timeDiff <= 30) {
      isNearPrayer = true;
      nextPrayer = PRAYER_NAMES[prayer as keyof typeof PRAYER_NAMES];
    }
  });
  
  // Special times for dua
  const isGoodTimeForDua = 
    (hour >= 4 && hour <= 6) || // Before/after Fajr
    (hour >= 11 && hour <= 13) || // Before/after Dhuhr  
    (hour >= 17 && hour <= 19); // Before/after Maghrib
  
  let guidance = 'Waktu yang baik untuk minum obat dan berdoa';
  let specialTime = undefined;
  
  if (isNearPrayer) {
    guidance = `Waktu sholat ${nextPrayer} akan tiba. Sempurnakan dengan doa setelah sholat`;
    specialTime = `Menjelang ${nextPrayer}`;
  } else if (hour >= 22 || hour <= 4) {
    guidance = 'Waktu istirahat. Pastikan tidur yang cukup untuk kesembuhan';
    specialTime = 'Waktu Istirahat';
  } else if (hour >= 5 && hour <= 7) {
    guidance = 'Pagi yang berkah. Mulai hari dengan bismillah dan doa';
    specialTime = 'Pagi Berkah';
  }
  
  return {
    isGoodTimeForMedication: !isNearPrayer,
    isGoodTimeForDua,
    specialTime,
    guidance
  };
}