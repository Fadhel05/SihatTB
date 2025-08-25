import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, MessageSquare, Plus, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Complaint, insertComplaintSchema } from '@shared/schema';

type ComplaintForm = {
  title: string;
  description: string;
};

const complaintSchema = insertComplaintSchema.pick({
  title: true,
  description: true,
});

export default function Complaints() {
  const [, setLocation] = useLocation();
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
      return await apiRequest('POST', '/api/patient/complaints', data);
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
      toast({
        title: 'Error',
        description: error.message || 'Gagal mengirim keluhan',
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
            <button 
              onClick={() => setLocation('/patient')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-slate-800">Keluhan</h1>
              <p className="text-sm text-slate-500">Riwayat keluhan dan konsultasi</p>
            </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-sihat-blue hover:bg-sihat-dark-blue min-h-[44px]"
                data-testid="button-new-complaint"
              >
                <Plus className="w-4 h-4 mr-2" />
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
                      data-testid="button-cancel-complaint"
                    >
                      Batal
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-sihat-blue hover:bg-sihat-dark-blue min-h-[44px]"
                      disabled={createComplaintMutation.isPending}
                      data-testid="button-submit-complaint"
                    >
                      {createComplaintMutation.isPending ? 'Mengirim...' : 'Kirim Keluhan'}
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
                        {complaint.title}
                      </CardTitle>
                      <p className="text-sm text-slate-500 mt-1">
                        {formatDate(complaint.createdAt?.toString() || '')}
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
                    {complaint.description}
                  </p>
                  
                  {complaint.response && (
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                      <h4 className="font-medium text-blue-800 mb-2">Respons Dokter:</h4>
                      <p className="text-blue-700" data-testid={`complaint-response-${complaint.id}`}>
                        {complaint.response}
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
