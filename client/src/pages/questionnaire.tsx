import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Thermometer, Wind, Droplet, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';

const TOTAL_STEPS = 5;

interface Symptom {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  color: string;
}

const symptoms: Symptom[] = [
  { id: 'fever', label: 'Demam', icon: Thermometer, color: 'text-red-500' },
  { id: 'cough', label: 'Batuk', icon: Wind, color: 'text-blue-500' },
  { id: 'blood_sputum', label: 'Dahak berdarah', icon: Droplet, color: 'text-red-600' },
  { id: 'night_sweats', label: 'Keringat malam', icon: Moon, color: 'text-purple-500' },
];

export default function Questionnaire() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  const progress = (currentStep / TOTAL_STEPS) * 100;

  const handleSymptomChange = (symptomId: string, checked: boolean) => {
    setSelectedSymptoms(prev => 
      checked 
        ? [...prev, symptomId]
        : prev.filter(id => id !== symptomId)
    );
  };

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Complete questionnaire
      setLocation('/patient');
    }
  };

  const handleSkip = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(prev => prev + 1);
    } else {
      setLocation('/patient');
    }
  };

  const handleBack = () => {
    if (currentStep === 1) {
      setLocation('/patient');
    } else {
      setCurrentStep(prev => prev - 1);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Gejala Hari Ini</h2>
            <p className="text-slate-600 mb-6">Pilih gejala yang Anda rasakan hari ini:</p>
            
            <div className="space-y-4">
              {symptoms.map((symptom) => (
                <label 
                  key={symptom.id}
                  className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <Checkbox 
                    checked={selectedSymptoms.includes(symptom.id)}
                    onCheckedChange={(checked) => handleSymptomChange(symptom.id, checked as boolean)}
                    data-testid={`checkbox-symptom-${symptom.id}`}
                  />
                  <div className="flex items-center space-x-3">
                    <symptom.icon className={`w-5 h-5 ${symptom.color}`} />
                    <span className="text-slate-700">{symptom.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        );
      
      case 2:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Riwayat Medis</h2>
            <p className="text-slate-600 mb-6">Informasi tentang riwayat kesehatan Anda:</p>
            <div className="text-center py-8">
              <p className="text-slate-500">Step 2 content coming soon...</p>
            </div>
          </div>
        );
      
      case 3:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Faktor Sosial</h2>
            <p className="text-slate-600 mb-6">Pertanyaan tentang lingkungan sosial:</p>
            <div className="text-center py-8">
              <p className="text-slate-500">Step 3 content coming soon...</p>
            </div>
          </div>
        );
      
      case 4:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Kepatuhan Minum Obat</h2>
            <p className="text-slate-600 mb-6">Evaluasi kepatuhan pengobatan:</p>
            <div className="text-center py-8">
              <p className="text-slate-500">Step 4 content coming soon...</p>
            </div>
          </div>
        );
      
      case 5:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Kondisi Mental</h2>
            <p className="text-slate-600 mb-6">Penilaian kesehatan mental:</p>
            <div className="text-center py-8">
              <p className="text-slate-500">Step 5 content coming soon...</p>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-teal-50">
      <header className="bg-white shadow-sm p-4">
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleBack}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-slate-800">Kuesioner Kesehatan</h1>
            <div className="flex items-center space-x-2 mt-1">
              <div className="flex-1">
                <Progress value={progress} className="h-2" />
              </div>
              <span className="text-sm text-slate-500" data-testid="text-step-indicator">
                {currentStep}/{TOTAL_STEPS}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="p-4">
        <Card className="shadow-lg">
          <CardContent className="p-6">
            {renderStepContent()}

            <div className="flex justify-between mt-8">
              <Button 
                variant="ghost"
                onClick={handleSkip}
                data-testid="button-skip"
              >
                Lewati
              </Button>
              <Button 
                onClick={handleNext}
                className="bg-sihat-blue hover:bg-sihat-dark-blue min-h-[44px]"
                data-testid="button-next"
              >
                {currentStep === TOTAL_STEPS ? 'Selesai' : 'Lanjut'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
