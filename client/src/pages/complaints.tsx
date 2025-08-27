import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageSquare, Plus, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { SihatFab } from '@/components/SihatFab';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Complaint } from '@shared/schema';
import { z } from 'zod';

type ComplaintForm = {
  title: string;
  description: string;
};

const complaintSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter").max(120, "Judul maksimal 120 karakter"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter").max(4000, "Deskripsi maksimal 4000 karakter"),
});

export default function Complaints() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: complaints = [], isLoading } = useQuery<Complaint[]>({
    queryKey: ['/api/patient/complaints'],
  });

  const form = useForm<ComplaintForm>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      title: '',
      description: '',
    },
  });

  const createComplaintMutation = useMutation({
    mutationFn: async (data: ComplaintForm) => {
      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.warn('Complaints submission failed:', {
          status: response.status,
          body: errorData
        });
        throw new Error(errorData.message || `Error ${response.status}`);
      }
      
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Berhasil',
        description: 'Keluhan Anda telah dikirim',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/patient/complaints'] });
      setDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      let errorMessage = 'Gagal mengirim keluhan';
      
      if (error.message) {
        if (error.message.includes('Data keluhan tidak valid')) {
          errorMessage = 'Data keluhan tidak valid. Periksa judul (3-120 karakter) dan deskripsi (10-4000 karakter).';
        } else if (error.message.includes('Unauthorized')) {
          errorMessage = 'Sesi Anda telah berakhir. Silakan login ulang.';
        } else if (error.message.includes('server')) {
          errorMessage = 'Server bermasalah. Coba lagi beberapa saat.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ComplaintForm) => {
    createComplaintMutation.mutate(data);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'reviewed':
        return <AlertCircle className="w-4 h-4" />;
      case 'resolved':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Menunggu';
      case 'reviewed':
        return 'Ditinjau';
      case 'resolved':
        return 'Selesai';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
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
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <BackButton fallbackPath="/patient" variant="dark" />
            <div>
              <h1 className="text-lg font-semibold text-slate-800">Keluhan</h1>
              <p className="text-sm text-slate-500">Riwayat keluhan dan konsultasi</p>
            </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-sihat-blue hover:bg-sihat-dark-blue text-white min-h-[44px] shadow-lg hover:shadow-xl transition-all duration-200"
                data-testid="button-new-complaint"
              >
                <Plus className="w-4 h-4 mr-2 text-white" />
                Keluhan Baru
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Kirim Keluhan Baru</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Judul Keluhan</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ringkasan keluhan Anda"
                            data-testid="input-complaint-title"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deskripsi</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Jelaskan keluhan Anda secara detail..."
                            rows={4}
                            data-testid="textarea-complaint-description"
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
                      onClick={() => setDialogOpen(false)}
                      className="text-slate-600 hover:bg-slate-100 min-h-[44px] transition-all duration-200"
                      data-testid="button-cancel-complaint"
                    >
                      Batal
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-sihat-blue hover:bg-sihat-dark-blue text-white min-h-[44px] shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={createComplaintMutation.isPending}
                      data-testid="button-submit-complaint"
                    >
                      {createComplaintMutation.isPending ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                          Mengirim...
                        </>
                      ) : (
                        'Kirim Keluhan'
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="p-4">
        {complaints.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-800 mb-2">Belum Ada Keluhan</h3>
              <p className="text-slate-500 mb-6">
                Anda belum memiliki keluhan yang tercatat. Gunakan tombol "Keluhan Baru" untuk mengirim keluhan pertama Anda.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {complaints.map((complaint) => (
              <Card key={complaint.id} className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg" data-testid={`complaint-title-${complaint.id}`}>
                        Keluhan #{complaint.id.slice(0, 8)}
                      </CardTitle>
                      <p className="text-sm text-slate-500 mt-1">
                        {formatDate(complaint.created_at?.toString() || '')}
                      </p>
                    </div>
                    <Badge 
                      className={`flex items-center space-x-1 ${getStatusColor(complaint.status || 'pending')}`}
                      data-testid={`complaint-status-${complaint.id}`}
                    >
                      {getStatusIcon(complaint.status || 'pending')}
                      <span>{getStatusText(complaint.status || 'pending')}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 mb-4" data-testid={`complaint-description-${complaint.id}`}>
                    {complaint.text}
                  </p>
                  
                  {complaint.doctor_response && (
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                      <h4 className="font-medium text-blue-800 mb-2">Respons Dokter:</h4>
                      <p className="text-blue-700" data-testid={`complaint-response-${complaint.id}`}>
                        {complaint.doctor_response}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      
      {/* Floating Sihat Button */}
      <SihatFab />
    </div>
  );
}
