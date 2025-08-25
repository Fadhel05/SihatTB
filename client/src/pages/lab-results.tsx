import React from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Download, Calendar, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LabResult } from '@shared/schema';

export default function LabResults() {
  const [, setLocation] = useLocation();

  const { data: labResults = [], isLoading } = useQuery<LabResult[]>({
    queryKey: ['/api/patient/lab-results'],
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleDownload = async (resultId: string, title: string) => {
    try {
      // This would typically generate a signed URL for download
      const response = await fetch(`/api/patient/lab-results/${resultId}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${title}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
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
            <h1 className="text-lg font-semibold text-slate-800">Hasil Laboratorium</h1>
            <p className="text-sm text-slate-500">Riwayat hasil pemeriksaan lab</p>
          </div>
        </div>
      </header>

      <main className="p-4">
        {labResults.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="p-8 text-center">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-800 mb-2">Belum Ada Hasil Lab</h3>
              <p className="text-slate-500">
                Hasil laboratorium Anda akan muncul di sini setelah dokter mengunggahnya.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {labResults.map((result) => (
              <Card key={result.id} className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                        <FileText className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg" data-testid={`lab-title-${result.id}`}>
                          {result.title}
                        </CardTitle>
                        <div className="flex items-center space-x-4 text-sm text-slate-500 mt-1">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(result.createdAt?.toString() || '')}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <User className="w-3 h-3" />
                            <span>Diunggah dokter</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <p className="text-slate-600">
                      File pemeriksaan laboratorium siap untuk diunduh
                    </p>
                    <Button
                      onClick={() => handleDownload(result.id, result.title)}
                      className="bg-sihat-blue hover:bg-sihat-dark-blue min-h-[44px]"
                      data-testid={`button-download-${result.id}`}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Unduh
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
