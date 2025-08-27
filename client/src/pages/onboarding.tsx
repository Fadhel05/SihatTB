import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { UserCircle, Stethoscope, Heart } from 'lucide-react';

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [selectedRole, setSelectedRole] = useState<'patient' | 'doctor' | null>(null);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { refreshUser } = useAuth();

  const handleRoleSelection = async () => {
    if (!selectedRole || !fullName.trim()) {
      toast({
        title: "Data tidak lengkap",
        description: "Pilih peran dan masukkan nama lengkap",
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

      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email!,
          full_name: fullName,
          role: selectedRole,
        });

      if (profileError) {
        throw profileError;
      }

      // If doctor, need to create doctor record
      if (selectedRole === 'doctor') {
        setLocation('/onboarding/doctor');
        return;
      }

      // For patient, redirect to patient dashboard
      await refreshUser();
      setLocation('/patient');

      toast({
        title: "Profil berhasil dibuat!",
        description: `Selamat datang sebagai ${selectedRole === 'doctor' ? 'dokter' : 'pasien'}`,
      });

    } catch (error: any) {
      toast({
        title: "Gagal membuat profil",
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
          <CardTitle className="text-2xl font-bold text-sihat-blue">
            Selamat Datang di SihatTB
          </CardTitle>
          <p className="text-gray-600">
            Pilih peran Anda untuk melanjutkan
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="fullName" className="text-base font-medium">
              Nama Lengkap
            </Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className="mt-2"
              data-testid="input-full-name"
            />
          </div>

          <div>
            <Label className="text-base font-medium mb-4 block">
              Pilih Peran Anda
            </Label>
            <RadioGroup 
              value={selectedRole || ''} 
              onValueChange={(value) => setSelectedRole(value as 'patient' | 'doctor')}
              className="space-y-4"
            >
              <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <RadioGroupItem value="patient" id="patient" />
                <div className="flex items-center space-x-3 flex-1">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Heart className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <Label htmlFor="patient" className="font-semibold cursor-pointer">
                      Pasien
                    </Label>
                    <p className="text-sm text-gray-600">
                      Saya adalah pasien TB yang ingin memantau pengobatan
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <RadioGroupItem value="doctor" id="doctor" />
                <div className="flex items-center space-x-3 flex-1">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Stethoscope className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <Label htmlFor="doctor" className="font-semibold cursor-pointer">
                      Dokter
                    </Label>
                    <p className="text-sm text-gray-600">
                      Saya adalah tenaga medis yang menangani pasien TB
                    </p>
                  </div>
                </div>
              </div>
            </RadioGroup>
          </div>

          <Button
            onClick={handleRoleSelection}
            disabled={loading || !selectedRole || !fullName.trim()}
            className="w-full bg-sihat-blue hover:bg-sihat-dark-blue"
            data-testid="button-continue"
          >
            {loading ? "Menyimpan..." : "Lanjutkan"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}