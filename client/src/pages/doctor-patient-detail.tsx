import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SihatFab } from "@/components/SihatFab";
import { ArrowLeft, Calendar, Phone, Mail, MapPin, FileText, TestTube } from "lucide-react";

interface PatientDetail {
  id: string;
  full_name: string;
  nik: string;
  birth_date: string;
  gender?: string;
  address?: string;
  phone?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  created_at: Date;
  profile?: {
    email: string;
    full_name: string;
  };
}

export default function DoctorPatientDetail() {
  const { id } = useParams();

  const { data: patient, isLoading: patientLoading } = useQuery({
    queryKey: [`/api/doctor/patients/${id}`],
    queryFn: async () => {
      const response = await fetch(`/api/doctor/patients/${id}`, {
        headers: {
          'Authorization': 'Bearer mock-token',
        },
      });
      if (!response.ok) throw new Error("Failed to fetch patient");
      return response.json() as Promise<PatientDetail>;
    },
  });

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

  if (patientLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/doctor/patients">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
          </div>
          <Card>
            <CardContent className="text-center py-12">
              <h2 className="text-xl font-semibold mb-2">Pasien tidak ditemukan</h2>
              <p className="text-gray-600">Pasien yang Anda cari tidak tersedia.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/doctor/patients">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white">{patient.full_name}</h1>
              <p className="text-white/80">Detail pasien dan riwayat pengobatan</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
              <Calendar className="h-4 w-4 mr-2" />
              Jadwalkan Kontrol
            </Button>
            <Button className="bg-white text-sihat-blue hover:bg-gray-50">
              <FileText className="h-4 w-4 mr-2" />
              Tambah Catatan
            </Button>
          </div>
        </div>

        {/* Patient Info Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-10 h-10 bg-sihat-blue rounded-full flex items-center justify-center text-white font-semibold">
                {patient.full_name.charAt(0).toUpperCase()}
              </div>
              Informasi Pasien
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nama Lengkap</label>
                  <p className="font-semibold">{patient.full_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">NIK</label>
                  <p className="font-mono">{patient.nik}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Tanggal Lahir & Usia</label>
                  <p>{new Date(patient.birth_date).toLocaleDateString('id-ID')} ({calculateAge(patient.birth_date)} tahun)</p>
                </div>
                {patient.gender && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Jenis Kelamin</label>
                    <p className="capitalize">{patient.gender === 'male' ? 'Laki-laki' : 'Perempuan'}</p>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                {patient.profile?.email && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      Email
                    </label>
                    <p>{patient.profile.email}</p>
                  </div>
                )}
                {patient.phone && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      Telepon
                    </label>
                    <p>{patient.phone}</p>
                  </div>
                )}
                {patient.address && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      Alamat
                    </label>
                    <p>{patient.address}</p>
                  </div>
                )}
                {patient.emergency_contact && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Kontak Darurat</label>
                    <p>{patient.emergency_contact}</p>
                    {patient.emergency_phone && (
                      <p className="text-sm text-gray-600">{patient.emergency_phone}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for detailed information */}
        <Tabs defaultValue="regimen" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 bg-white/20 backdrop-blur-sm">
            <TabsTrigger value="regimen" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue">
              Regimen
            </TabsTrigger>
            <TabsTrigger value="adherence" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue">
              Kepatuhan
            </TabsTrigger>
            <TabsTrigger value="lab-results" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue">
              Hasil Lab
            </TabsTrigger>
            <TabsTrigger value="appointments" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue">
              Jadwal
            </TabsTrigger>
          </TabsList>

          <TabsContent value="regimen">
            <Card>
              <CardHeader>
                <CardTitle>Regimen Pengobatan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-orange-100 text-orange-800">Fase Intensif</Badge>
                    <span className="text-sm text-gray-600">Aktif sejak {new Date(patient.created_at).toLocaleDateString('id-ID')}</span>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Rifampin + Isoniazid + Ethambutol + Pyrazinamide</h4>
                    <p className="text-sm text-gray-600 mb-2">600mg + 300mg + 800mg + 1500mg</p>
                    <p className="text-sm">
                      <strong>Frekuensi:</strong> 1x sehari<br />
                      <strong>Waktu:</strong> 08:00<br />
                      <strong>Instruksi:</strong> Minum dengan makanan di pagi hari
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="adherence">
            <Card>
              <CardHeader>
                <CardTitle>Kepatuhan Minum Obat</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Kalender kepatuhan akan ditampilkan di sini</p>
                    <p className="text-sm text-gray-500">Data kepatuhan sedang dikumpulkan</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lab-results">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Hasil Pemeriksaan Lab</CardTitle>
                  <Button size="sm">
                    <TestTube className="h-4 w-4 mr-2" />
                    Upload Hasil Lab
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TestTube className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Belum ada hasil lab yang diupload</p>
                  <p className="text-sm text-gray-500">Upload hasil lab pertama untuk pasien ini</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appointments">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Jadwal Kontrol</CardTitle>
                  <Button size="sm">
                    <Calendar className="h-4 w-4 mr-2" />
                    Buat Jadwal
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Belum ada jadwal kontrol</p>
                  <p className="text-sm text-gray-500">Buat jadwal kontrol rutin untuk pasien</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Floating Sihat Button */}
      <SihatFab />
    </div>
  );
}