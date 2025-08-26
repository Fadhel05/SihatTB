import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Heart, Clock, Book, Calendar, Moon, Sun, Star, BookOpen, Coffee } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { SihatButton } from '@/components/sihat-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface PrayerTime {
  name: string;
  time: string;
  icon: React.ElementType;
}

interface IslamicContent {
  id: string;
  title: string;
  arabic: string;
  translation: string;
  source: string;
  category: 'doa' | 'ayat' | 'hadits';
}

export default function IslamicHealth() {
  const [currentTab, setCurrentTab] = useState('doa');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Sample prayer times (in real app, this would come from API or calculation)
  const prayerTimes: PrayerTime[] = [
    { name: 'Subuh', time: '04:45', icon: Sun },
    { name: 'Dzuhur', time: '12:15', icon: Sun },
    { name: 'Ashar', time: '15:30', icon: Sun },
    { name: 'Maghrib', time: '18:10', icon: Moon },
    { name: 'Isya', time: '19:25', icon: Star },
  ];

  const doaContent: IslamicContent[] = [
    {
      id: '1',
      title: 'Doa Untuk Kesembuhan',
      arabic: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ وَاشْفِ أَنْتَ الشَّافِي لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا',
      translation: 'Ya Allah, Tuhan manusia, hilangkanlah penyakit dan sembuhkanlah. Engkaulah Yang Maha Menyembuhkan, tidak ada kesembuhan kecuali kesembuhan dari-Mu, kesembuhan yang tidak meninggalkan penyakit',
      source: 'HR. Bukhari dan Muslim',
      category: 'doa'
    },
    {
      id: '2',
      title: 'Doa Sebelum Minum Obat',
      arabic: 'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      translation: 'Dengan nama Allah yang tidak ada sesuatu yang dapat membahayakan bersama nama-Nya, baik di bumi maupun di langit. Dan Dia Maha Mendengar lagi Maha Mengetahui',
      source: 'HR. Abu Dawud dan At-Tirmidzi',
      category: 'doa'
    },
    {
      id: '3',
      title: 'Doa Syukur Atas Kesehatan',
      arabic: 'الْحَمْدُ لِلَّهِ الَّذِي عَافَانِي فِي بَدَنِي وَرَدَّ عَلَيَّ رُوحِي وَأَذِنَ لِي بِذِكْرِهِ',
      translation: 'Segala puji bagi Allah yang telah memberikan kesehatan pada badanku, mengembalikan ruhku, dan mengizinkanku untuk berdzikir kepada-Nya',
      source: 'HR. At-Tirmidzi',
      category: 'doa'
    }
  ];

  const ayatContent: IslamicContent[] = [
    {
      id: '4',
      title: 'Al-Isra Ayat 82',
      arabic: 'وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ',
      translation: 'Dan Kami turunkan dari Al-Quran suatu yang menjadi penyembuh dan rahmat bagi orang-orang yang beriman',
      source: 'QS. Al-Isra: 82',
      category: 'ayat'
    },
    {
      id: '5',
      title: 'Al-Baqarah Ayat 186',
      arabic: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
      translation: 'Dan apabila hamba-hamba-Ku bertanya kepadamu tentang Aku, maka (jawablah), bahwasanya Aku adalah dekat. Aku mengabulkan permohonan orang yang berdoa apabila ia memohon kepada-Ku',
      source: 'QS. Al-Baqarah: 186',
      category: 'ayat'
    }
  ];

  const haditsContent: IslamicContent[] = [
    {
      id: '6',
      title: 'Pentingnya Berobat',
      arabic: 'مَا أَنْزَلَ اللَّهُ دَاءً إِلَّا أَنْزَلَ لَهُ شِفَاءً',
      translation: 'Allah tidak menurunkan suatu penyakit melainkan Dia menurunkan pula obatnya',
      source: 'HR. Bukhari',
      category: 'hadits'
    },
    {
      id: '7',
      title: 'Kesehatan Adalah Nikmat',
      arabic: 'نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ الصِّحَّةُ وَالْفَرَاغُ',
      translation: 'Ada dua nikmat yang banyak manusia tertipu padanya: kesehatan dan waktu luang',
      source: 'HR. Bukhari',
      category: 'hadits'
    }
  ];

  const getNextPrayer = () => {
    const now = currentTime;
    const currentTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    for (const prayer of prayerTimes) {
      if (prayer.time > currentTimeStr) {
        return prayer;
      }
    }
    return prayerTimes[0]; // Next day's first prayer
  };

  const nextPrayer = getNextPrayer();

  const renderContent = (content: IslamicContent[]) => (
    <div className="space-y-4">
      {content.map((item) => (
        <Card key={item.id} className="border-l-4 border-l-emerald-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-slate-800">{item.title}</CardTitle>
            <Badge variant="secondary" className="w-fit">
              {item.source}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-emerald-50 p-4 rounded-lg">
              <p className="text-right text-xl leading-relaxed font-arabic text-emerald-800">
                {item.arabic}
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-slate-700 leading-relaxed italic">
                "{item.translation}"
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <BackButton fallbackPath="/patient" />
          <div>
            <h1 className="text-2xl font-bold text-emerald-800">Kesehatan Islam</h1>
            <p className="text-emerald-600">Panduan spiritual dalam penyembuhan</p>
          </div>
        </div>

        {/* Prayer Times Card */}
        <Card className="mb-6 bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Waktu Sholat Hari Ini
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-4 mb-4">
              {prayerTimes.map((prayer) => {
                const Icon = prayer.icon;
                const isNext = prayer.name === nextPrayer.name;
                return (
                  <div
                    key={prayer.name}
                    className={`text-center p-3 rounded-lg ${
                      isNext ? 'bg-white/20 border-2 border-white/40' : 'bg-white/10'
                    }`}
                  >
                    <Icon className="h-4 w-4 mx-auto mb-1" />
                    <p className="text-sm font-medium">{prayer.name}</p>
                    <p className="text-xs opacity-90">{prayer.time}</p>
                  </div>
                );
              })}
            </div>
            <div className="bg-white/10 p-3 rounded-lg">
              <p className="text-sm opacity-90">Sholat berikutnya:</p>
              <p className="font-bold">{nextPrayer.name} - {nextPrayer.time}</p>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-800">
              <BookOpen className="h-5 w-5" />
              Panduan Spiritual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={currentTab} onValueChange={setCurrentTab}>
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="doa" className="flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Doa-doa
                </TabsTrigger>
                <TabsTrigger value="ayat" className="flex items-center gap-2">
                  <Book className="h-4 w-4" />
                  Ayat Al-Quran
                </TabsTrigger>
                <TabsTrigger value="hadits" className="flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  Hadits
                </TabsTrigger>
              </TabsList>

              <TabsContent value="doa">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">Doa-doa untuk Kesembuhan</h3>
                  <p className="text-slate-600 mb-4">
                    Berdoalah dengan khusyuk sambil tetap berikhtiar dengan minum obat secara teratur
                  </p>
                </div>
                {renderContent(doaContent)}
              </TabsContent>

              <TabsContent value="ayat">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">Ayat-ayat tentang Kesembuhan</h3>
                  <p className="text-slate-600 mb-4">
                    Al-Quran adalah obat dan rahmat bagi orang-orang yang beriman
                  </p>
                </div>
                {renderContent(ayatContent)}
              </TabsContent>

              <TabsContent value="hadits">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">Hadits tentang Kesehatan</h3>
                  <p className="text-slate-600 mb-4">
                    Petunjuk Rasulullah ﷺ tentang pentingnya menjaga kesehatan
                  </p>
                </div>
                {renderContent(haditsContent)}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="grid md:grid-cols-2 gap-4 mt-6 mb-6">
          <Link href="/patient/fasting-guide">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
              <CardContent className="p-6 text-center">
                <Coffee className="h-8 w-8 text-amber-600 mx-auto mb-3" />
                <h3 className="font-semibold text-amber-800 mb-2">Panduan Puasa</h3>
                <p className="text-sm text-amber-700">Panduan lengkap puasa untuk pasien TB dengan dasar syariat Islam</p>
              </CardContent>
            </Card>
          </Link>
          
          <Card className="h-full border-teal-200 bg-gradient-to-r from-teal-50 to-cyan-50">
            <CardContent className="p-6 text-center">
              <Calendar className="h-8 w-8 text-teal-600 mx-auto mb-3" />
              <h3 className="font-semibold text-teal-800 mb-2">Kalender Hijriah</h3>
              <p className="text-sm text-teal-700">Lihat tanggal penting Islam dan sesuaikan jadwal pengobatan</p>
            </CardContent>
          </Card>
        </div>

        {/* Islamic Health Tips */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-emerald-800">Tips Kesehatan Islami</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-800">Prinsip Tawakal & Ikhtiar</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>• Berdoa sebelum dan sesudah minum obat</li>
                  <li>• Minum obat dengan niat ibadah</li>
                  <li>• Percaya pada takdir Allah sambil tetap berusaha</li>
                  <li>• Bersyukur atas setiap perbaikan kondisi</li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-800">Adab Dalam Pengobatan</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>• Memulai dengan bismillah</li>
                  <li>• Mengkonsumsi makanan halal dan baik</li>
                  <li>• Menjaga kebersihan sebagai bagian dari iman</li>
                  <li>• Istirahat yang cukup sesuai sunnah</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Spiritual Progress */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-emerald-800">Progres Spiritual Hari Ini</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Sholat 5 Waktu</span>
                  <span>3/5</span>
                </div>
                <Progress value={60} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Baca Doa Sebelum Obat</span>
                  <span>2/3</span>
                </div>
                <Progress value={66} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Dzikir Pagi & Petang</span>
                  <span>1/2</span>
                </div>
                <Progress value={50} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <SihatButton />
    </div>
  );
}