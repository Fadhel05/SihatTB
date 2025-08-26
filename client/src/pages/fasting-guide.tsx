import React, { useState } from 'react';
import { Calendar, Clock, AlertTriangle, CheckCircle, Heart, Book } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { SihatButton } from '@/components/sihat-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface FastingRule {
  title: string;
  description: string;
  islamicBasis: string;
  medicalNote: string;
  isRecommended: boolean;
}

export default function FastingGuide() {
  const [selectedMonth, setSelectedMonth] = useState('ramadan');

  const fastingRules: FastingRule[] = [
    {
      title: 'Puasa Ramadan untuk Pasien TB',
      description: 'Pasien TB yang dalam kondisi stabil dan telah berkonsultasi dengan dokter dapat menjalankan puasa Ramadan dengan penyesuaian jadwal minum obat.',
      islamicBasis: '"Barangsiapa di antara kamu sakit atau dalam perjalanan, maka (iftarnya) dengan puasa sebanyak hari yang ditinggalkannya pada hari-hari lain" (QS. Al-Baqarah: 185)',
      medicalNote: 'Konsultasikan dengan dokter untuk penyesuaian jadwal obat menjadi 2x sehari (sahur dan berbuka)',
      isRecommended: true
    },
    {
      title: 'Puasa Sunah untuk Pasien TB',
      description: 'Puasa sunah seperti Senin-Kamis dapat dilakukan jika kondisi pasien stabil dan tidak mengganggu jadwal minum obat.',
      islamicBasis: '"Rasulullah ﷺ berpuasa pada hari Senin dan Kamis" (HR. Tirmidzi)',
      medicalNote: 'Pastikan obat tetap diminum sesuai jadwal. Jika jadwal obat bertabrakan, prioritaskan kesehatan',
      isRecommended: true
    },
    {
      title: 'Kondisi Tidak Dianjurkan Puasa',
      description: 'Pasien dalam fase intensif pengobatan atau kondisi TB berat tidak dianjurkan berpuasa.',
      islamicBasis: '"Allah menghendaki kemudahan bagimu, dan tidak menghendaki kesukaran bagimu" (QS. Al-Baqarah: 185)',
      medicalNote: 'Fase intensif (2-3 bulan pertama) memerlukan pengobatan ketat. Puasa dapat ditunda hingga kondisi stabil',
      isRecommended: false
    }
  ];

  const medicationScheduleAdjustments = [
    {
      normal: '08:00 - 14:00 - 20:00',
      ramadan: '04:30 (Sahur) - 19:00 (Berbuka)',
      note: 'Dosis disesuaikan menjadi 2x sehari dengan interval 12-14 jam'
    },
    {
      normal: '08:00 - 20:00',
      ramadan: '04:30 (Sahur) - 19:00 (Berbuka)',
      note: 'Jadwal ideal untuk obat 2x sehari'
    }
  ];

  const fastingTips = [
    {
      icon: Clock,
      title: 'Atur Jadwal Obat',
      description: 'Konsultasikan dengan dokter untuk mengubah jadwal minum obat menjadi saat sahur dan berbuka'
    },
    {
      icon: Heart,
      title: 'Monitor Kondisi',
      description: 'Perhatikan gejala seperti lemas berlebihan, pusing, atau sesak napas. Segera berbuka jika diperlukan'
    },
    {
      icon: Book,
      title: 'Niat yang Benar',
      description: 'Niatkan puasa sebagai ibadah sambil tetap menjaga kesehatan sebagai amanah Allah'
    }
  ];

  const duaFasting = [
    {
      title: 'Doa Niat Puasa',
      arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَذِهِ السَّنَةِ لِلَّهِ تَعَالَى',
      translation: 'Saya niat puasa besok untuk menunaikan fardhu bulan Ramadan tahun ini karena Allah Ta\'ala',
      time: 'Sebelum tidur atau saat sahur'
    },
    {
      title: 'Doa Berbuka Puasa',
      arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
      translation: 'Ya Allah, karena-Mu aku berpuasa dan dengan rezeki-Mu aku berbuka',
      time: 'Saat berbuka puasa'
    },
    {
      title: 'Doa Setelah Minum Obat',
      arabic: 'اللَّهُمَّ اشْفِنِي بِشِفَائِكَ وَدَاوِنِي بِدَوَائِكَ وَأَذْهِبْ عَنِّي الْبَأْسَ رَبَّ النَّاسِ',
      translation: 'Ya Allah, sembuhkan aku dengan kesembuhan-Mu, obati aku dengan obat-Mu, dan hilangkan dariku penyakit, wahai Tuhan manusia',
      time: 'Setelah minum obat saat sahur/berbuka'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <BackButton fallbackPath="/patient/islamic-health" />
          <div>
            <h1 className="text-2xl font-bold text-indigo-800">Panduan Puasa untuk Pasien TB</h1>
            <p className="text-indigo-600">Menjalankan ibadah puasa dengan tetap menjaga kesehatan</p>
          </div>
        </div>

        {/* Important Notice */}
        <Alert className="mb-6 border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            <strong>Penting:</strong> Selalu konsultasikan dengan dokter sebelum memutuskan untuk berpuasa. 
            Setiap kondisi pasien berbeda dan memerlukan pendekatan individual.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="rules" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="rules">Aturan Syariat</TabsTrigger>
            <TabsTrigger value="medical">Panduan Medis</TabsTrigger>
            <TabsTrigger value="schedule">Jadwal Obat</TabsTrigger>
            <TabsTrigger value="dua">Doa & Dzikir</TabsTrigger>
          </TabsList>

          <TabsContent value="rules" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-indigo-800">Hukum Puasa dalam Islam untuk Orang Sakit</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {fastingRules.map((rule, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-gray-800">{rule.title}</h3>
                        <Badge variant={rule.isRecommended ? "default" : "secondary"}>
                          {rule.isRecommended ? "Dianjurkan" : "Tidak Dianjurkan"}
                        </Badge>
                      </div>
                      
                      <p className="text-gray-700 mb-3">{rule.description}</p>
                      
                      <div className="bg-blue-50 p-3 rounded-md mb-3">
                        <p className="text-sm text-blue-800 font-medium">Dasar Syariat:</p>
                        <p className="text-sm text-blue-700 italic">"{rule.islamicBasis}"</p>
                      </div>
                      
                      <div className="bg-green-50 p-3 rounded-md">
                        <p className="text-sm text-green-800 font-medium">Catatan Medis:</p>
                        <p className="text-sm text-green-700">{rule.medicalNote}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="medical" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-indigo-800">Tips Puasa Sehat untuk Pasien TB</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  {fastingTips.map((tip, index) => {
                    const Icon = tip.icon;
                    return (
                      <div key={index} className="text-center p-4 border rounded-lg">
                        <Icon className="h-8 w-8 text-indigo-600 mx-auto mb-3" />
                        <h3 className="font-semibold text-gray-800 mb-2">{tip.title}</h3>
                        <p className="text-sm text-gray-600">{tip.description}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-semibold text-red-800 mb-2">Tanda-tanda Harus Segera Berbuka:</h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    <li>• Pusing berat atau pingsan</li>
                    <li>• Sesak napas yang tidak normal</li>
                    <li>• Demam tinggi</li>
                    <li>• Mual dan muntah berlebihan</li>
                    <li>• Lemas tidak bisa beraktivitas</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-indigo-800">Penyesuaian Jadwal Minum Obat</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {medicationScheduleAdjustments.map((schedule, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Jadwal Normal:</p>
                          <p className="text-lg font-mono text-gray-800">{schedule.normal}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600">Jadwal Ramadan:</p>
                          <p className="text-lg font-mono text-indigo-600">{schedule.ramadan}</p>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm text-gray-700">{schedule.note}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Alert className="mt-4">
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Penyesuaian ini harus dilakukan dengan pengawasan dokter. Jangan mengubah dosis atau jadwal 
                    tanpa konsultasi medis terlebih dahulu.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dua" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-indigo-800">Doa dan Dzikir Saat Puasa</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {duaFasting.map((dua, index) => (
                    <div key={index} className="border-l-4 border-l-indigo-500 pl-4">
                      <h3 className="font-semibold text-gray-800 mb-2">{dua.title}</h3>
                      <div className="bg-indigo-50 p-4 rounded-lg mb-3">
                        <p className="text-right text-xl leading-relaxed font-arabic text-indigo-800 mb-2">
                          {dua.arabic}
                        </p>
                        <p className="text-indigo-700 italic">"{dua.translation}"</p>
                      </div>
                      <p className="text-sm text-gray-600">
                        <strong>Waktu:</strong> {dua.time}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <h4 className="font-semibold text-purple-800 mb-2">Amalan Tambahan Saat Puasa:</h4>
                  <ul className="text-sm text-purple-700 space-y-1">
                    <li>• Perbanyak istighfar dan dzikir</li>
                    <li>• Baca Al-Quran setiap hari</li>
                    <li>• Sholat tahajud jika kuat</li>
                    <li>• Berdoa untuk kesembuhan dan kesehatan</li>
                    <li>• Bersedekah sesuai kemampuan</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      <SihatButton />
    </div>
  );
}