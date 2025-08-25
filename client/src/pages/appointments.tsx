import React from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Clock, MapPin, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Appointment } from '@shared/schema';

export default function Appointments() {
  const [, setLocation] = useLocation();

  const { data: appointments = [], isLoading } = useQuery<Appointment[]>({
    queryKey: ['/api/patient/appointments'],
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'Terjadwal';
      case 'completed':
        return 'Selesai';
      case 'cancelled':
        return 'Dibatalkan';
      default:
        return status;
    }
  };

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-teal-50">
      <header className="bg-white shadow-sm p-4">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setLocation('/patient')}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Jadwal Konsultasi</h1>
            <p className="text-sm text-slate-500">Riwayat dan jadwal pertemuan</p>
          </div>
        </div>
      </header>

      <main className="p-4">
        {appointments.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="p-8 text-center">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-800 mb-2">Belum Ada Jadwal</h3>
              <p className="text-slate-500">
                Jadwal konsultasi dengan dokter akan muncul di sini.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <Card 
                key={appointment.id} 
                className={`shadow-lg hover:shadow-xl transition-shadow ${
                  isUpcoming(appointment.scheduledAt?.toString() || '') ? 'border-l-4 border-l-sihat-blue' : ''
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 bg-sihat-blue/10 rounded-full flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-sihat-blue" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg" data-testid={`appointment-title-${appointment.id}`}>
                          {appointment.title}
                        </CardTitle>
                        <div className="flex items-center space-x-4 text-sm text-slate-500 mt-1">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(appointment.scheduledAt?.toString() || '')}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatTime(appointment.scheduledAt?.toString() || '')}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge 
                      className={getStatusColor(appointment.status || 'scheduled')}
                      data-testid={`appointment-status-${appointment.id}`}
                    >
                      {getStatusText(appointment.status || 'scheduled')}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {appointment.description && (
                    <p className="text-slate-700 mb-3" data-testid={`appointment-description-${appointment.id}`}>
                      {appointment.description}
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-4 text-sm text-slate-500">
                    <span className="flex items-center space-x-1">
                      <User className="w-3 h-3" />
                      <span>Konsultasi dengan dokter</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>Klinik TB</span>
                    </span>
                  </div>
                  
                  {isUpcoming(appointment.scheduledAt?.toString() || '') && 
                   appointment.status === 'scheduled' && (
                    <div className="mt-4 p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
                      <p className="text-blue-700 text-sm font-medium">
                        Jangan lupa datang tepat waktu untuk konsultasi Anda
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
