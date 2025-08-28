import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import HexagonLogo from '@/components/hexagon-logo';

const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const { signIn, user, loading } = useAuth();
  const [, setLocation] = useLocation();
  
  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Redirect if already authenticated
  React.useEffect(() => {
    if (user && !loading) {
      setLocation(user.role === 'doctor' ? '/doctor' : '/patient');
    }
  }, [user, loading, setLocation]);

  const onSubmit = async (data: LoginForm) => {
    try {
      await signIn(data.email, data.password);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-sky-50 to-teal-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex justify-center mb-4">
            <HexagonLogo size="lg" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">SihatTB</h1>
          <p className="text-slate-600">Manajemen Perawatan Tuberkulosis</p>
        </div>

        {/* Demo Account Information Bar */}
        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-teal-50 border border-blue-200 rounded-lg shadow-sm">
          <h3 className="text-sm font-semibold text-blue-800 mb-2">Masuklah dengan Akun Demo:</h3>
          <div className="space-y-2 text-xs">
            <div className="bg-white p-2 rounded border-l-4 border-blue-400">
              <p className="font-medium text-blue-700">Login as Doctor</p>
              <p className="text-slate-600">Email: dr.sihat@hospital.com</p>
              <p className="text-slate-600">Password: doctor123</p>
            </div>
            <div className="bg-white p-2 rounded border-l-4 border-teal-400">
              <p className="font-medium text-teal-700">Login as Patient</p>
              <p className="text-slate-600">Email: nabilaalyazhd@gmail.com</p>
              <p className="text-slate-600">Password: 12345678</p>
            </div>
          </div>
        </div>

        <Card className="shadow-xl animate-slide-up">
          <CardHeader className="text-center">
            <h2 className="text-xl font-semibold">Masuk ke Akun</h2>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="masukkan@email.com"
                          data-testid="input-email"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="********"
                          data-testid="input-password"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  loading={form.formState.isSubmitting}
                  className="w-full bg-gradient-to-r from-sihat-blue to-sihat-teal hover:from-sihat-dark-blue hover:to-sihat-blue text-white"
                  ariaLabel="Masuk ke aplikasi"
                  data-testid="button-login"
                >
                  Masuk
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
