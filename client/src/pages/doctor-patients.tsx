import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SihatFab } from "@/components/SihatFab";
import { ArrowLeft, Search, Users, Plus, Calendar, AlertCircle } from "lucide-react";

interface Patient {
  id: string;
  full_name: string;
  nik: string;
  birth_date: string;
  phone?: string;
  created_at: Date;
  profile?: {
    email: string;
    full_name: string;
  };
}

export default function DoctorPatients() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ["/api/doctor/patients"],
    queryFn: async () => {
      const response = await fetch("/api/doctor/patients", {
        headers: {
          'Authorization': 'Bearer mock-token', // Mock auth for now
        },
      });
      if (!response.ok) throw new Error("Failed to fetch patients");
      return response.json() as Promise<Patient[]>;
    },
  });

  const filteredPatients = patients.filter(patient =>
    patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.nik.includes(searchQuery) ||
    patient.profile?.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      return age - 1;
    }
    return age;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/doctor">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 transition-all duration-200">
                <ArrowLeft className="h-5 w-5 text-white" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white">Manajemen Pasien</h1>
              <p className="text-white/80">Kelola dan pantau pasien TB Anda</p>
            </div>
          </div>
          
          <Button className="bg-white text-sihat-blue hover:bg-gray-50 hover:text-sihat-dark-blue min-h-[44px] shadow-lg hover:shadow-xl transition-all duration-200">
            <Plus className="h-4 w-4 mr-2 text-sihat-blue" />
            Tambah Pasien
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            data-testid="input-search-patients"
            placeholder="Cari pasien berdasarkan nama, NIK, atau email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white"
          />
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{patients.length}</p>
                  <p className="text-sm text-gray-600">Total Pasien</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{patients.length}</p>
                  <p className="text-sm text-gray-600">Pasien Aktif</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-sm text-gray-600">Perlu Perhatian</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Patients List */}
        <div className="space-y-4">
          {filteredPatients.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {searchQuery ? "Tidak ada pasien yang ditemukan" : "Belum ada pasien"}
                </h3>
                <p className="text-gray-600 mb-4">
                  {searchQuery 
                    ? "Coba ubah kata kunci pencarian" 
                    : "Tambahkan pasien pertama untuk mulai memantau pengobatan TB"
                  }
                </p>
                {!searchQuery && (
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Pasien Pertama
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredPatients.map((patient) => (
              <Link key={patient.id} href={`/doctor/patients/${patient.id}`}>
                <Card data-testid={`card-patient-${patient.id}`} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-sihat-blue/10 rounded-full flex items-center justify-center">
                          <span className="text-sihat-blue font-semibold text-lg">
                            {patient.full_name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{patient.full_name}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                            <span>NIK: {patient.nik}</span>
                            <span>Usia: {calculateAge(patient.birth_date)} tahun</span>
                            {patient.phone && <span>📞 {patient.phone}</span>}
                          </div>
                          {patient.profile?.email && (
                            <p className="text-sm text-gray-500 mt-1">
                              📧 {patient.profile.email}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2">
                        <Badge className="bg-green-100 text-green-800">
                          Fase Intensif
                        </Badge>
                        <span className="text-xs text-gray-500">
                          Terdaftar: {new Date(patient.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
      
      {/* Floating Sihat Button */}
      <SihatFab />
    </div>
  );
}