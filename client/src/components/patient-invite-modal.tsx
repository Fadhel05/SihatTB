import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { insertPatientSchema } from '@shared/schema';

const inviteSchema = insertPatientSchema.extend({
  email: z.string().email('Email tidak valid'),
});

type InviteForm = z.infer<typeof inviteSchema>;

interface PatientInviteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PatientInviteModal({ open, onOpenChange }: PatientInviteModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const form = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: '',
      name: '',
      nik: '',
      birthDate: '',
    },
  });

  const inviteMutation = useMutation({
    mutationFn: async (data: InviteForm) => {
      return await apiRequest('POST', '/api/doctor/invite-patient', data);
    },
    onSuccess: () => {
      toast({
        title: 'Berhasil',
        description: 'Undangan telah dikirim ke pasien',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/doctor/patients'] });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Gagal mengirim undangan',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: InviteForm) => {
    inviteMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Undang Pasien Baru
            <button 
              onClick={() => onOpenChange(false)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
              data-testid="button-close-invite"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Pasien</FormLabel>
                  <FormControl>
                    <Input 
                      type="email" 
                      placeholder="pasien@email.com"
                      data-testid="input-invite-email"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Lengkap</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Nama pasien"
                      data-testid="input-invite-name"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="nik"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>NIK</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="16 digit NIK"
                      maxLength={16}
                      data-testid="input-invite-nik"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="birthDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tanggal Lahir</FormLabel>
                  <FormControl>
                    <Input 
                      type="date"
                      data-testid="input-invite-birthdate"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end space-x-3 pt-4">
              <Button 
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-invite"
              >
                Batal
              </Button>
              <Button 
                type="submit"
                className="bg-sihat-blue hover:bg-sihat-dark-blue min-h-[44px]"
                disabled={inviteMutation.isPending}
                data-testid="button-send-invite"
              >
                {inviteMutation.isPending ? 'Mengirim...' : 'Kirim Undangan'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
