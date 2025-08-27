import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BackButton } from '@/components/back-button';
import { SihatFab } from '@/components/SihatFab';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { User, Phone, MapPin, Calendar, Users, LogOut } from 'lucide-react';
import { Patient } from '@shared/schema';
import BottomNav from '@/components/bottom-nav';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Nama minimal 2 karakter'),
  phone: z.string().min(10, 'Nomor telepon minimal 10 digit'),
  address: z.string().min(5, 'Alamat minimal 5 karakter'),
  emergency_contact: z.string().min(2, 'Nama kontak darurat minimal 2 karakter'),
  emergency_phone: z.string().min(10, 'Nomor kontak darurat minimal 10 digit'),
});

type ProfileForm = z.infer<typeof profileSchema>;

// Function to get display name based on email
const getDisplayNameFromEmail = (email: string): string => {
  const emailToNameMap: Record<string, string> = {
    'nabilaalyazhd@gmail.com': 'Nabila Alya Zahida',
    'febriliantoyogiek@gmail.com': 'Yogiek Febrilianto',
    'dyanatairdinaanthea@gmail.com': 'Dyanata Irdina Anthea',
  };
  
  return emailToNameMap[email] || email.split('@')[0]; // fallback to username part of email
};

export default function Profile() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patient, isLoading } = useQuery<Patient>({
    queryKey: ['/api/patient/profile'],
    enabled: !!user,
  });

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: '',
      phone: '',
      address: '',
      emergency_contact: '',
      emergency_phone: '',
    },
  });

  // Update form when patient data loads
  React.useEffect(() => {
    if (patient) {
      form.reset({
        full_name: patient.full_name || '',
        phone: patient.phone || '',
        address: patient.address || '',
        emergency_contact: patient.emergency_contact || '',
        emergency_phone: patient.emergency_phone || '',
      });
    }
  }, [patient, form]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      return await apiRequest('PATCH', '/api/patient/profile', data);
    },
    onSuccess: () => {
      toast({
        title: 'Berhasil',
        description: 'Profil Anda telah diperbarui',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/patient/profile'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Gagal memperbarui profil',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ProfileForm) => {
    updateProfileMutation.mutate(data);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  if (isLoading || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-teal-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-sihat-blue to-sihat-teal text-white p-4 pb-6">
        <div className="flex items-center gap-4 mb-4">
          <BackButton fallbackPath="/patient" />
          <div>
            <h1 className="text-2xl font-bold">Profil Saya</h1>
            <p className="text-sky-100">Kelola informasi personal Anda</p>
          </div>
        </div>
      </div>

      <div className="p-4 max-w-2xl mx-auto">
        {/* User Info Card */}
        <Card className="mb-6 shadow-lg">
          <CardHeader className="text-center pb-2">
            <div className="w-20 h-20 bg-gradient-to-br from-sihat-blue to-sihat-teal rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-xl">{user?.email ? getDisplayNameFromEmail(user.email) : patient.full_name}</CardTitle>
            <p className="text-slate-500">{user?.email}</p>
          </CardHeader>
        </Card>

        {/* Personal Info */}
        <Card className="mb-6 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Informasi Personal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-sm text-slate-500">Tanggal Lahir</p>
                <p className="font-medium">{formatDate(patient.birth_date)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-sm text-slate-500">Jenis Kelamin</p>
                <p className="font-medium capitalize">{patient.gender === 'male' ? 'Laki-laki' : 'Perempuan'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-sm text-slate-500">NIK</p>
                <p className="font-medium">{patient.nik}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Editable Profile Form */}
        <Card className="mb-6 shadow-lg">
          <CardHeader>
            <CardTitle>Edit Profil</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Lengkap</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Masukkan nama lengkap"
                          data-testid="input-full-name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nomor Telepon</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Masukkan nomor telepon"
                          data-testid="input-phone"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Alamat</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Masukkan alamat lengkap"
                          data-testid="input-address"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emergency_contact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kontak Darurat (Nama)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nama kontak darurat"
                          data-testid="input-emergency-contact"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emergency_phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nomor Kontak Darurat</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nomor telepon kontak darurat"
                          data-testid="input-emergency-phone"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-sihat-blue to-sihat-teal hover:from-sihat-dark-blue hover:to-sihat-blue"
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-save-profile"
                >
                  {updateProfileMutation.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Sign Out Button */}
        <Card className="shadow-lg">
          <CardContent className="p-4">
            <Button
              onClick={handleSignOut}
              variant="outline"
              className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              data-testid="button-sign-out"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Keluar dari Akun
            </Button>
          </CardContent>
        </Card>
      </div>

      <BottomNav />
      <SihatFab />
    </div>
  );
}