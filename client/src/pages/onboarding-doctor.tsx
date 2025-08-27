import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { Stethoscope, Building, FileText } from 'lucide-react';

export default function OnboardingDoctor() {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    licenseNumber: '',
    specialization: '',
    hospital: '',
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { refreshUser } = useAuth();

  const handleSubmit = async () => {
    if (!formData.licenseNumber.trim() || !formData.hospital.trim()) {
      toast({
        title: "Data tidak lengkap",
        description: "Nomor STR dan nama rumah sakit wajib diisi",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Create doctor record
      const { error } = await supabase
        .from('doctors')
        .insert({
          user_id: user.id,
          license_number: formData.licenseNumber,
          specialization: formData.specialization || null,
          hospital: formData.hospital,
        });

      if (error) {
        throw error;
      }

      await refreshUser();
      setLocation('/doctor');

      toast({
        title: "Profil dokter berhasil dibuat!",
        description: "Selamat datang di SihatTB",
      });

    } catch (error: any) {
      toast({
        title: "Gagal membuat profil dokter",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Stethoscope className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-sihat-blue">
            Lengkapi Profil Dokter
          </CardTitle>
          <p className="text-gray-600">
            Informasi tambahan untuk verifikasi profesi
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="licenseNumber" className="text-base font-medium flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Nomor STR (Surat Tanda Registrasi) *
            </Label>
            <Input
              id="licenseNumber"
              value={formData.licenseNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, licenseNumber: e.target.value }))}
              placeholder="Contoh: STR-12345678"
              className="mt-2"
              data-testid="input-license-number"
            />
          </div>

          <div>
            <Label htmlFor="specialization" className="text-base font-medium flex items-center gap-2">
              <Stethoscope className="h-4 w-4" />
              Spesialisasi (Opsional)
            </Label>
            <Input
              id="specialization"
              value={formData.specialization}
              onChange={(e) => setFormData(prev => ({ ...prev, specialization: e.target.value }))}
              placeholder="Contoh: Pulmonologi, Penyakit Dalam"
              className="mt-2"
              data-testid="input-specialization"
            />
          </div>

          <div>
            <Label htmlFor="hospital" className="text-base font-medium flex items-center gap-2">
              <Building className="h-4 w-4" />
              Rumah Sakit / Klinik *
            </Label>
            <Input
              id="hospital"
              value={formData.hospital}
              onChange={(e) => setFormData(prev => ({ ...prev, hospital: e.target.value }))}
              placeholder="Contoh: RSUD Sihat Sentosa"
              className="mt-2"
              data-testid="input-hospital"
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => setLocation('/onboarding')}
              variant="outline"
              className="flex-1"
              data-testid="button-back"
            >
              Kembali
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || !formData.licenseNumber.trim() || !formData.hospital.trim()}
              className="flex-1 bg-sihat-blue hover:bg-sihat-dark-blue"
              data-testid="button-submit"
            >
              {loading ? "Menyimpan..." : "Selesai"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}