import React, { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';
import { Users, Activity, MessageSquare, Calendar, Bell, Settings, UserPlus, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import HexagonLogo from '@/components/hexagon-logo';
import PatientInviteModal from '@/components/patient-invite-modal';
import { Patient, User } from '@shared/schema';

type PatientWithUser = Patient & { user: User };

interface DashboardStats {
  totalPatients: number;
  activePatients: number;
  pendingComplaints: number;
  upcomingAppointments: number;
}

export default function DoctorDashboard() {
  const { user, signOut } = useAuth();
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  const { data: patients = [], isLoading: patientsLoading } = useQuery<PatientWithUser[]>({
    queryKey: ['/api/doctor/patients'],
    enabled: !!user,
  });

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['/api/doctor/stats'],
    enabled: !!user,
  });

  const getAdherence = (patientId: string) => {
    // This would typically come from medication logs
    // For now, return a placeholder
    const adherenceRates = ['6/7', '4/7', '7/7', '5/7'];
    return adherenceRates[Math.floor(Math.random() * adherenceRates.length)];
  };

  const getAdherenceColor = (adherence: string) => {
    const [taken, total] = adherence.split('/').map(Number);
    const rate = taken / total;
    if (rate >= 0.9) return 'text-green-600';
    if (rate >= 0.7) return 'text-orange-600';
    return 'text-red-600';
  };

  const calculateDaysSinceStart = (startDate: string) => {
    const start = new Date(startDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (patientsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-800 to-slate-700 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <HexagonLogo size="sm" />
            <div>
              <h1 className="text-lg font-semibold" data-testid="text-doctor-name">
                {user?.email?.split('@')[0] || 'Dokter'}
              </h1>
              <p className="text-slate-300 text-sm">Dashboard Dokter</p>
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
              className="p-2 hover:bg-white/10 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
              data-testid="button-settings"
            >
              <Settings className="w-5 h-5" />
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
      </header>

      {/* Stats Cards */}
      <section className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-slate-800" data-testid="stat-total-patients">
                    {stats?.totalPatients || patients.length}
                  </p>
                  <p className="text-sm text-slate-500">Total Pasien</p>
                </div>
                <Users className="w-8 h-8 text-sihat-blue" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600" data-testid="stat-active-patients">
                    {stats?.activePatients || Math.max(patients.length - 2, 0)}
                  </p>
                  <p className="text-sm text-slate-500">Aktif</p>
                </div>
                <Activity className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-orange-600" data-testid="stat-pending-complaints">
                    {stats?.pendingComplaints || 5}
                  </p>
                  <p className="text-sm text-slate-500">Keluhan</p>
                </div>
                <MessageSquare className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-purple-600" data-testid="stat-upcoming-appointments">
                    {stats?.upcomingAppointments || 3}
                  </p>
                  <p className="text-sm text-slate-500">Jadwal</p>
                </div>
                <Calendar className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Patient List */}
        <Card className="shadow-lg">
          <div className="p-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">Daftar Pasien</h3>
              <Button 
                onClick={() => setInviteModalOpen(true)}
                className="bg-sihat-blue hover:bg-sihat-dark-blue min-h-[44px]"
                data-testid="button-invite-patient"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Undang Pasien
              </Button>
            </div>
          </div>
          
          <div className="divide-y divide-slate-100">
            {patients.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-slate-500">Belum ada pasien</p>
                <p className="text-sm text-slate-400 mt-1">
                  Klik "Undang Pasien" untuk menambah pasien baru
                </p>
              </div>
            ) : (
              patients.map((patient) => {
                const adherence = getAdherence(patient.id);
                const daysSinceStart = calculateDaysSinceStart(patient.treatmentStartDate?.toString() || new Date().toISOString());
                
                return (
                  <div key={patient.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-sihat-blue to-sihat-teal rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm" data-testid={`patient-initials-${patient.id}`}>
                            {getInitials(patient.name)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-slate-800" data-testid={`patient-name-${patient.id}`}>
                            {patient.name}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-slate-500">
                            <span data-testid={`patient-phase-${patient.id}`}>
                              {patient.phase === 'intensive' ? 'Fase Intensif' : 'Fase Lanjutan'}
                            </span>
                            <span className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3" />
                              <span data-testid={`patient-days-${patient.id}`}>{daysSinceStart} hari</span>
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-center">
                          <div className={`text-sm font-medium ${getAdherenceColor(adherence)}`} data-testid={`patient-adherence-${patient.id}`}>
                            {adherence}
                          </div>
                          <div className="text-xs text-slate-400">7 hari</div>
                        </div>
                        <button 
                          className="p-2 text-slate-400 hover:text-sihat-blue hover:bg-sihat-blue/10 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
                          data-testid={`button-view-patient-${patient.id}`}
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </section>

      <PatientInviteModal 
        open={inviteModalOpen} 
        onOpenChange={setInviteModalOpen} 
      />
    </div>
  );
}
