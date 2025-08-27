import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Heart, Shield, Stethoscope, Activity, Bell, Pill, ClipboardList, MessageSquare, FileText, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { SihatFab } from '@/components/SihatFab';
import BottomNav from '@/components/bottom-nav';
import HexagonLogo from '@/components/hexagon-logo';
import { Patient, Medication } from '@shared/schema';

// Mapping email ke nama panggilan
const getDisplayName = (email: string, fullName?: string) => {
  const emailToNickname: Record<string, string> = {
    'febriliantoyogiek@gmail.com': 'Yogiek',
    'nabilaalyazhd@gmail.com': 'Alya', 
    'dyanatairdinaanthea@gmail.com': 'Nata'
  };
  
  return emailToNickname[email] || fullName || 'Pasien';
};

export default function PatientDashboard() {
  const { user, signOut } = useAuth();

  const { data: patient, isLoading: patientLoading } = useQuery<Patient>({
    queryKey: ['/api/patient/profile'],
    enabled: !!user,
  });

  const { data: medications = [] } = useQuery<Medication[]>({
    queryKey: ['/api/patient/medications'],
    enabled: !!user,
  });

  const calculateTreatmentProgress = () => {
    if (!patient?.created_at) return { days: 0, total: 180 };
    
    const startDate = new Date(patient.created_at);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - startDate.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return { days, total: 180 };
  };

  const progress = calculateTreatmentProgress();
  const progressPercentage = Math.min((progress.days / progress.total) * 100, 100);

  const careModules = [
    {
      title: 'Promotif',
      subtitle: 'Edukasi & Promosi',
      icon: Heart,
      color: 'from-green-400 to-green-500',
      path: '/patient/education',
    },
    {
      title: 'Preventif',
      subtitle: 'Pencegahan',
      icon: Shield,
      color: 'from-blue-400 to-blue-500',
      path: '/patient/reminders',
    },
    {
      title: 'Kuratif',
      subtitle: 'Pengobatan',
      icon: Stethoscope,
      color: 'from-red-400 to-red-500',
      path: '/patient/questionnaire',
    },
    {
      title: 'Rehabilitatif',
      subtitle: 'Pemulihan',
      icon: Activity,
      color: 'from-purple-400 to-purple-500',
      path: '/patient/community',
    },
    {
      title: 'Kesehatan Islam',
      subtitle: 'Spiritual & Doa',
      icon: Heart,
      color: 'from-emerald-400 to-emerald-500',
      path: '/patient/islamic-health',
    },
  ];

  const quickActions = [
    { title: 'Kuesioner', icon: ClipboardList, color: 'text-sihat-blue', path: '/patient/questionnaire' },
    { title: 'Keluhan', icon: MessageSquare, color: 'text-orange-500', path: '/patient/complaints' },
    { title: 'Hasil Lab', icon: FileText, color: 'text-purple-500', path: '/patient/lab-results' },
    { title: 'Jadwal', icon: Calendar, color: 'text-green-500', path: '/patient/appointments' },
    { title: 'Doa Kesehatan', icon: Heart, color: 'text-emerald-500', path: '/patient/islamic-health' },
  ];

  if (patientLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-teal-50 pb-20">
      {/* Header */}
      <header className="bg-gradient-to-r from-sihat-blue to-sihat-teal text-white p-4 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <HexagonLogo size="sm" />
            <div>
              <h1 className="text-lg font-semibold" data-testid="text-welcome">
                Selamat datang!
              </h1>
              <p className="text-sky-100 text-sm">Pasien TB</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              className="p-2 hover:bg-white/10 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
            </button>
            <button 
              onClick={signOut}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
              data-testid="button-logout"
            >
              Keluar
            </button>
          </div>
        </div>

        {/* Progress Banner with Pilot Badge */}
        <Card className="bg-white/10 backdrop-blur-sm border-none">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Progress Pengobatan</span>
                <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium">
                  6-Week Pilot
                </span>
              </div>
              <span className="text-sm" data-testid="text-progress">
                {progress.days}/{progress.total} hari
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-sky-100">
              Target adherence: 85% | Baseline: 62% | Your contribution to pilot research 📊
            </div>
          </CardContent>
        </Card>
      </header>

      {/* Main Content */}
      <main className="p-4">
        {/* Care Modules Grid */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Modul Perawatan</h2>
          
          {/* 4 Modul Utama dalam grid 2x2 */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            {careModules.slice(0, 4).map((module) => (
              <Link key={module.path} href={module.path}>
                <button 
                  className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] min-h-[120px] w-full"
                  data-testid={`module-${module.title.toLowerCase()}`}
                >
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className={`w-12 h-12 bg-gradient-to-br ${module.color} rounded-full flex items-center justify-center`}>
                      <module.icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="font-medium text-slate-800">{module.title}</span>
                    <span className="text-xs text-slate-500">{module.subtitle}</span>
                  </div>
                </button>
              </Link>
            ))}
          </div>
          
          {/* Modul Kesehatan Islam di tengah */}
          <div className="flex justify-center">
            <div className="w-64">
              {careModules.slice(4, 5).map((module) => (
                <Link key={module.path} href={module.path}>
                  <button 
                    className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] min-h-[120px] w-full"
                    data-testid={`module-${module.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <div className="flex flex-col items-center text-center space-y-2">
                      <div className={`w-12 h-12 bg-gradient-to-br ${module.color} rounded-full flex items-center justify-center`}>
                        <module.icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="font-medium text-slate-800">{module.title}</span>
                      <span className="text-xs text-slate-500">{module.subtitle}</span>
                    </div>
                  </button>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Medication Reminder */}
        {medications.length > 0 && (
          <section className="mb-6">
            <Card className="shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-slate-800">Pengingat Obat</h3>
                  <Switch defaultChecked data-testid="switch-medication-reminder" />
                </div>
                {medications.map((medication) => (
                  <div key={medication.id} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-sihat-blue to-sihat-teal rounded-full flex items-center justify-center">
                      <Pill className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800" data-testid={`text-medication-${medication.id}`}>
                        {medication.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {medication.schedule.join(' & ')}
                      </p>
                    </div>
                    <Button 
                      size="md"
                      variant="solid"
                      className="bg-green-100 text-green-700 hover:bg-green-200 hover:text-green-800 font-medium"
                      ariaLabel={`Tandai ${medication.name} sudah diminum`}
                      data-testid={`button-taken-${medication.id}`}
                    >
                      Sudah Minum
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        )}

        {/* Quick Actions */}
        <section>
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Aksi Cepat</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Link key={action.path} href={action.path}>
                <button 
                  className="bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition-all flex items-center space-x-3 min-h-[56px] w-full"
                  data-testid={`quick-${action.title.toLowerCase()}`}
                >
                  <action.icon className={`w-5 h-5 ${action.color}`} />
                  <span className="text-sm font-medium text-slate-700">{action.title}</span>
                </button>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
      
      {/* Floating Sihat Button */}
      <SihatFab />
    </div>
  );
}
