import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Thermometer, Wind, Droplet, Moon, AlertTriangle, CheckCircle } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import { SihatFab } from '@/components/SihatFab';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

const TOTAL_STEPS = 5;

// Define validation schemas for each step
const symptomsSchema = z.object({
  symptoms: z.array(z.string()).min(1, "Pilih minimal satu gejala"),
  severityLevel: z.enum(["ringan", "sedang", "berat"], {
    required_error: "Pilih tingkat keparahan",
  }),
  duration: z.enum(["kurang-1-minggu", "1-2-minggu", "lebih-2-minggu"], {
    required_error: "Pilih durasi gejala",
  }),
});

const historySchema = z.object({
  previousTB: z.enum(["ya", "tidak"], {
    required_error: "Pilih riwayat TB sebelumnya",
  }),
  familyHistory: z.enum(["ya", "tidak"], {
    required_error: "Pilih riwayat TB keluarga",
  }),
  previousTreatment: z.string().optional(),
  allergies: z.string().optional(),
});

const socialSchema = z.object({
  livingCondition: z.enum(["sendiri", "keluarga", "kos", "lainnya"], {
    required_error: "Pilih kondisi tempat tinggal",
  }),
  ventilation: z.enum(["baik", "sedang", "buruk"], {
    required_error: "Pilih kondisi ventilasi",
  }),
  smoking: z.enum(["tidak", "kadang", "rutin"], {
    required_error: "Pilih kebiasaan merokok",
  }),
  workExposure: z.enum(["ya", "tidak"], {
    required_error: "Pilih paparan di tempat kerja",
  }),
});

const adherenceSchema = z.object({
  medicationCompliance: z.enum(["selalu", "sering", "kadang", "jarang"], {
    required_error: "Pilih tingkat kepatuhan",
  }),
  missedDoses: z.enum(["tidak-pernah", "1-2-kali", "3-5-kali", "lebih-5-kali"], {
    required_error: "Pilih frekuensi lupa minum obat",
  }),
  sideEffects: z.array(z.string()),
  difficultyLevel: z.enum(["mudah", "sedang", "sulit"], {
    required_error: "Pilih tingkat kesulitan minum obat",
  }),
});

const mentalHealthSchema = z.object({
  moodLevel: z.enum(["sangat-baik", "baik", "biasa", "buruk", "sangat-buruk"], {
    required_error: "Pilih kondisi mood",
  }),
  anxietyLevel: z.enum(["tidak-ada", "ringan", "sedang", "tinggi"], {
    required_error: "Pilih tingkat kecemasan",
  }),
  supportSystem: z.enum(["sangat-baik", "baik", "cukup", "kurang"], {
    required_error: "Pilih tingkat dukungan",
  }),
  additionalConcerns: z.string().optional(),
});

interface Symptom {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  color: string;
}

const symptoms: Symptom[] = [
  { id: 'fever', label: 'Demam > 1 bulan', icon: Thermometer, color: 'text-red-500' },
  { id: 'cough', label: 'Batuk berdahak > 2 minggu', icon: Wind, color: 'text-blue-500' },
  { id: 'blood_sputum', label: 'Dahak berdarah', icon: Droplet, color: 'text-red-600' },
  { id: 'night_sweats', label: 'Keringat malam', icon: Moon, color: 'text-purple-500' },
  { id: 'weight_loss', label: 'Penurunan berat badan', icon: AlertTriangle, color: 'text-orange-500' },
  { id: 'fatigue', label: 'Mudah lelah', icon: AlertTriangle, color: 'text-gray-500' },
  { id: 'appetite_loss', label: 'Nafsu makan menurun', icon: AlertTriangle, color: 'text-yellow-500' },
  { id: 'chest_pain', label: 'Nyeri dada', icon: AlertTriangle, color: 'text-red-400' },
];

const sideEffectOptions = [
  "Mual",
  "Muntah", 
  "Pusing",
  "Gatal-gatal",
  "Perubahan warna urin",
  "Gangguan penglihatan",
  "Tidak ada efek samping",
];

export default function Questionnaire() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(3); // Start at step 3 for testing
  const [testValue, setTestValue] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  console.log('Questionnaire component mounted, current step:', currentStep);
  console.log('Test value:', testValue);

  const progress = (currentStep / TOTAL_STEPS) * 100;
  
  console.log('Progress calculated:', progress, 'Current step:', currentStep);

  // Forms for each step
  const symptomsForm = useForm({
    resolver: zodResolver(symptomsSchema),
    defaultValues: {
      symptoms: [],
      severityLevel: "",
      duration: "",
    },
  });

  const historyForm = useForm({
    resolver: zodResolver(historySchema),
    defaultValues: {
      previousTB: "",
      familyHistory: "",
      previousTreatment: "",
      allergies: "",
    },
  });

  const socialForm = useForm({
    resolver: zodResolver(socialSchema),
    defaultValues: {
      livingCondition: "",
      ventilation: "",
      smoking: "",
      workExposure: "",
    },
  });
  
  console.log('Social form initialized:', socialForm);
  console.log('Social form values:', socialForm.getValues());

  const adherenceForm = useForm({
    resolver: zodResolver(adherenceSchema),
    defaultValues: {
      medicationCompliance: "",
      missedDoses: "",
      sideEffects: [],
      difficultyLevel: "",
    },
  });

  const mentalHealthForm = useForm({
    resolver: zodResolver(mentalHealthSchema),
    defaultValues: {
      moodLevel: "",
      anxietyLevel: "",
      supportSystem: "",
      additionalConcerns: "",
    },
  });

  // Get current form based on step
  const getCurrentForm = () => {
    switch (currentStep) {
      case 1: return symptomsForm;
      case 2: return historyForm;
      case 3: return socialForm;
      case 4: return adherenceForm;
      case 5: return mentalHealthForm;
      default: return symptomsForm;
    }
  };

  const currentForm = getCurrentForm();

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit questionnaire");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Kuesioner berhasil dikirim!",
        description: "Terima kasih telah mengisi kuesioner. Dokter akan meninjau jawaban Anda.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/patient"] });
      setLocation("/patient");
    },
    onError: () => {
      toast({
        title: "Gagal mengirim kuesioner",
        description: "Terjadi kesalahan. Silakan coba lagi.",
        variant: "destructive",
      });
    },
  });

  const nextStep = async () => {
    // Validate current form before proceeding
    const isValid = await currentForm.trigger();
    if (!isValid) {
      toast({
        title: "Data tidak lengkap",
        description: "Harap lengkapi semua field yang diperlukan.",
        variant: "destructive",
      });
      return;
    }

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    } else {
      // Submit all forms data
      await submitQuestionnaire();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const submitQuestionnaire = async () => {
    // Validate all forms
    const symptomsData = symptomsForm.getValues();
    const historyData = historyForm.getValues();
    const socialData = socialForm.getValues();
    const adherenceData = adherenceForm.getValues();
    const mentalHealthData = mentalHealthForm.getValues();

    // Check for high-risk conditions
    const isHighRisk = 
      symptomsData.severityLevel === "berat" ||
      adherenceData.medicationCompliance === "jarang" ||
      mentalHealthData.moodLevel === "sangat-buruk";

    const allData = {
      step: "complete",
      answers: {
        symptoms: symptomsData,
        history: historyData,
        social: socialData,
        adherence: adherenceData,
        mentalHealth: mentalHealthData,
      },
      is_flagged: isHighRisk,
    };

    submitMutation.mutate(allData);
  };

  const handleBack = () => {
    if (currentStep === 1) {
      setLocation('/patient');
    } else {
      prevStep();
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Gejala yang Dialami</h2>
            <p className="text-slate-600 mb-6">Pilih gejala yang Anda rasakan dalam 2 minggu terakhir:</p>
            
            <div className="space-y-4 mb-6">
              {symptoms.map((symptom) => (
                <Controller
                  key={symptom.id}
                  name="symptoms"
                  control={symptomsForm.control}
                  render={({ field }) => {
                    const isChecked = (field.value as string[] || []).includes(symptom.id);
                    const handleToggle = () => {
                      const currentSymptoms = field.value as string[] || [];
                      const updatedSymptoms = isChecked
                        ? currentSymptoms.filter((id: string) => id !== symptom.id)
                        : [...currentSymptoms, symptom.id];
                      field.onChange(updatedSymptoms);
                    };
                    
                    return (
                      <label 
                        className="flex items-center gap-3 rounded-xl border border-black/10 bg-white px-3 py-2 hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <Checkbox 
                          checked={isChecked}
                          onCheckedChange={handleToggle}
                          data-testid={`checkbox-symptom-${symptom.id}`}
                        />
                        <div className="flex items-center gap-3 pointer-events-none">
                          <span className="icon-chip">
                            <symptom.icon className={`w-5 h-5 icon-guard ${symptom.color}`} />
                          </span>
                          <span className="text-slate-700">{symptom.label}</span>
                        </div>
                      </label>
                    );
                  }}
                />
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-base font-medium">Tingkat keparahan gejala:</Label>
                <Controller
                  name="severityLevel"
                  control={symptomsForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="ringan" id="ringan" data-testid="radio-severity-ringan" />
                        <Label htmlFor="ringan" className="cursor-pointer">Ringan (tidak mengganggu aktivitas)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sedang" id="sedang" data-testid="radio-severity-sedang" />
                        <Label htmlFor="sedang" className="cursor-pointer">Sedang (sedikit mengganggu aktivitas)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="berat" id="berat" data-testid="radio-severity-berat" />
                        <Label htmlFor="berat" className="cursor-pointer">Berat (sangat mengganggu aktivitas)</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Durasi gejala:</Label>
                <Controller
                  name="duration"
                  control={symptomsForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="kurang-1-minggu" id="kurang-1-minggu" data-testid="radio-duration-kurang-1-minggu" />
                        <Label htmlFor="kurang-1-minggu" className="cursor-pointer">Kurang dari 1 minggu</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="1-2-minggu" id="1-2-minggu" data-testid="radio-duration-1-2-minggu" />
                        <Label htmlFor="1-2-minggu" className="cursor-pointer">1-2 minggu</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="lebih-2-minggu" id="lebih-2-minggu" data-testid="radio-duration-lebih-2-minggu" />
                        <Label htmlFor="lebih-2-minggu" className="cursor-pointer">Lebih dari 2 minggu</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Riwayat Medis</h2>
            <p className="text-slate-600 mb-6">Informasi tentang riwayat kesehatan Anda:</p>
            
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">Apakah Anda pernah menderita TB sebelumnya?</Label>
                <Controller
                  name="previousTB"
                  control={historyForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="ya" id="prev-tb-ya" data-testid="radio-previous-tb-ya" />
                        <Label htmlFor="prev-tb-ya" className="cursor-pointer">Ya</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="tidak" id="prev-tb-tidak" data-testid="radio-previous-tb-tidak" />
                        <Label htmlFor="prev-tb-tidak" className="cursor-pointer">Tidak</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Apakah ada keluarga yang pernah menderita TB?</Label>
                <Controller
                  name="familyHistory"
                  control={historyForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="ya" id="family-tb-ya" data-testid="radio-family-tb-ya" />
                        <Label htmlFor="family-tb-ya" className="cursor-pointer">Ya</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="tidak" id="family-tb-tidak" data-testid="radio-family-tb-tidak" />
                        <Label htmlFor="family-tb-tidak" className="cursor-pointer">Tidak</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Riwayat pengobatan sebelumnya (opsional):</Label>
                <Controller
                  name="previousTreatment"
                  control={historyForm.control}
                  render={({ field }) => (
                    <Textarea 
                      {...field}
                      placeholder="Jelaskan pengobatan TB sebelumnya jika ada..."
                      className="mt-2"
                    />
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Alergi obat (opsional):</Label>
                <Controller
                  name="allergies"
                  control={historyForm.control}
                  render={({ field }) => (
                    <Textarea 
                      {...field}
                      placeholder="Sebutkan obat yang menyebabkan alergi jika ada..."
                      className="mt-2"
                    />
                  )}
                />
              </div>
            </div>
          </div>
        );
      
      case 3:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Faktor Sosial & Lingkungan</h2>
            <p className="text-slate-600 mb-6">Informasi tentang lingkungan tempat tinggal:</p>
            
            <div className="space-y-6">
              {/* Debug test button */}
              <div className="p-4 bg-yellow-100 rounded-lg">
                <p className="text-sm font-medium mb-2">Debug Test (Current: {testValue})</p>
                <button 
                  onClick={() => {
                    console.log('Test button clicked!');
                    setTestValue('button-clicked-' + Date.now());
                  }}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Test Click
                </button>
              </div>
              
              <div>
                <Label className="text-base font-medium">Kondisi tempat tinggal:</Label>
                <Controller
                  name="livingCondition"
                  control={socialForm.control}
                  render={({ field }) => {
                    const handleRadioChange = (value: string) => {
                      console.log('Radio clicked:', value);
                      console.log('Current field value:', field.value);
                      field.onChange(value);
                      console.log('After onChange:', value);
                    };
                    
                    console.log('Render - current value:', field.value);
                    
                    return (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'sendiri', label: 'Tinggal sendiri' },
                        { value: 'keluarga', label: 'Tinggal dengan keluarga' },
                        { value: 'kos', label: 'Tinggal di kos/kontrakan' },
                        { value: 'lainnya', label: 'Lainnya' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => handleRadioChange(option.value)}
                        >
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            field.value === option.value 
                              ? 'border-sihat-blue bg-sihat-blue' 
                              : 'border-gray-300'
                          }`}>
                            {field.value === option.value && (
                              <div className="w-2 h-2 rounded-full bg-white"></div>
                            )}
                          </div>
                          <span className="cursor-pointer flex-1">{option.label}</span>
                        </div>
                      ))}
                    </div>
                    );
                  }}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Kondisi ventilasi rumah:</Label>
                <Controller
                  name="ventilation"
                  control={socialForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2 space-y-2">
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="baik" id="vent-baik" data-testid="radio-ventilation-baik" className="cursor-pointer" />
                        <Label htmlFor="vent-baik" className="cursor-pointer flex-1">Baik (banyak jendela, sirkulasi udara lancar)</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="sedang" id="vent-sedang" data-testid="radio-ventilation-sedang" className="cursor-pointer" />
                        <Label htmlFor="vent-sedang" className="cursor-pointer flex-1">Sedang (ada jendela tapi terbatas)</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="buruk" id="vent-buruk" data-testid="radio-ventilation-buruk" className="cursor-pointer" />
                        <Label htmlFor="vent-buruk" className="cursor-pointer flex-1">Buruk (sedikit atau tidak ada jendela)</Label>
                      </div>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Kebiasaan merokok:</Label>
                <Controller
                  name="smoking"
                  control={socialForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2 space-y-2">
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="tidak" id="smoke-tidak" data-testid="radio-smoking-tidak" className="cursor-pointer" />
                        <Label htmlFor="smoke-tidak" className="cursor-pointer flex-1">Tidak merokok</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="kadang" id="smoke-kadang" data-testid="radio-smoking-kadang" className="cursor-pointer" />
                        <Label htmlFor="smoke-kadang" className="cursor-pointer flex-1">Kadang-kadang</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="rutin" id="smoke-rutin" data-testid="radio-smoking-rutin" className="cursor-pointer" />
                        <Label htmlFor="smoke-rutin" className="cursor-pointer flex-1">Rutin setiap hari</Label>
                      </div>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Apakah pekerjaan Anda berisiko terpapar debu/asap?</Label>
                <Controller
                  name="workExposure"
                  control={socialForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2 space-y-2">
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="ya" id="work-ya" data-testid="radio-work-exposure-ya" className="cursor-pointer" />
                        <Label htmlFor="work-ya" className="cursor-pointer flex-1">Ya</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value="tidak" id="work-tidak" data-testid="radio-work-exposure-tidak" className="cursor-pointer" />
                        <Label htmlFor="work-tidak" className="cursor-pointer flex-1">Tidak</Label>
                      </div>
                    </RadioGroup>
                  )}
                />
              </div>
            </div>
          </div>
        );
      
      case 4:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Kepatuhan Pengobatan</h2>
            <p className="text-slate-600 mb-6">Evaluasi kepatuhan dalam minum obat TB:</p>
            
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">Seberapa sering Anda minum obat sesuai jadwal?</Label>
                <Controller
                  name="medicationCompliance"
                  control={adherenceForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="selalu" id="comp-selalu" data-testid="radio-compliance-selalu" />
                        <Label htmlFor="comp-selalu" className="cursor-pointer">Selalu tepat waktu</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sering" id="comp-sering" data-testid="radio-compliance-sering" />
                        <Label htmlFor="comp-sering" className="cursor-pointer">Sering (kadang terlambat 1-2 jam)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="kadang" id="comp-kadang" data-testid="radio-compliance-kadang" />
                        <Label htmlFor="comp-kadang" className="cursor-pointer">Kadang-kadang (sering lupa)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="jarang" id="comp-jarang" data-testid="radio-compliance-jarang" />
                        <Label htmlFor="comp-jarang" className="cursor-pointer">Jarang sesuai jadwal</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Berapa kali Anda lupa minum obat dalam 1 minggu terakhir?</Label>
                <Controller
                  name="missedDoses"
                  control={adherenceForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="tidak-pernah" id="miss-tidak" data-testid="radio-missed-doses-tidak-pernah" />
                        <Label htmlFor="miss-tidak" className="cursor-pointer">Tidak pernah</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="1-2-kali" id="miss-1-2" data-testid="radio-missed-doses-1-2-kali" />
                        <Label htmlFor="miss-1-2" className="cursor-pointer">1-2 kali</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="3-5-kali" id="miss-3-5" data-testid="radio-missed-doses-3-5-kali" />
                        <Label htmlFor="miss-3-5" className="cursor-pointer">3-5 kali</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="lebih-5-kali" id="miss-lebih-5" data-testid="radio-missed-doses-lebih-5-kali" />
                        <Label htmlFor="miss-lebih-5" className="cursor-pointer">Lebih dari 5 kali</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Efek samping yang dialami:</Label>
                <div className="mt-2 space-y-2">
                  {sideEffectOptions.map((effect) => (
                    <Controller
                      key={effect}
                      name="sideEffects"
                      control={adherenceForm.control}
                      render={({ field }) => (
                        <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                          <Checkbox 
                            checked={(field.value as string[] || []).includes(effect)}
                            onCheckedChange={(checked) => {
                              const currentEffects = field.value as string[] || [];
                              const updatedEffects = checked
                                ? [...currentEffects, effect]
                                : currentEffects.filter((e: string) => e !== effect);
                              field.onChange(updatedEffects);
                            }}
                            data-testid={`checkbox-side-effect-${effect.toLowerCase().replace(/\s+/g, '-')}`}
                          />
                          <span className="text-sm cursor-pointer pointer-events-none">{effect}</span>
                        </label>
                      )}
                    />
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Seberapa sulit minum obat TB bagi Anda?</Label>
                <Controller
                  name="difficultyLevel"
                  control={adherenceForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="mudah" id="diff-mudah" data-testid="radio-difficulty-mudah" />
                        <Label htmlFor="diff-mudah" className="cursor-pointer">Mudah (tidak ada masalah)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sedang" id="diff-sedang" data-testid="radio-difficulty-sedang" />
                        <Label htmlFor="diff-sedang" className="cursor-pointer">Sedang (ada sedikit kendala)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sulit" id="diff-sulit" data-testid="radio-difficulty-sulit" />
                        <Label htmlFor="diff-sulit" className="cursor-pointer">Sulit (banyak kendala)</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>
            </div>
          </div>
        );
      
      case 5:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Kondisi Mental & Emosional</h2>
            <p className="text-slate-600 mb-6">Penilaian kondisi mental dan dukungan sosial:</p>
            
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">Bagaimana kondisi mood/perasaan Anda akhir-akhir ini?</Label>
                <Controller
                  name="moodLevel"
                  control={mentalHealthForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sangat-baik" id="mood-sangat-baik" data-testid="radio-mood-sangat-baik" />
                        <Label htmlFor="mood-sangat-baik" className="cursor-pointer">Sangat baik (selalu ceria dan optimis)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="baik" id="mood-baik" data-testid="radio-mood-baik" />
                        <Label htmlFor="mood-baik" className="cursor-pointer">Baik (umumnya positive)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="biasa" id="mood-biasa" data-testid="radio-mood-biasa" />
                        <Label htmlFor="mood-biasa" className="cursor-pointer">Biasa saja (naik turun)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="buruk" id="mood-buruk" data-testid="radio-mood-buruk" />
                        <Label htmlFor="mood-buruk" className="cursor-pointer">Buruk (sering sedih atau tertekan)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sangat-buruk" id="mood-sangat-buruk" data-testid="radio-mood-sangat-buruk" />
                        <Label htmlFor="mood-sangat-buruk" className="cursor-pointer">Sangat buruk (hampir selalu sedih)</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Tingkat kecemasan tentang penyakit TB:</Label>
                <Controller
                  name="anxietyLevel"
                  control={mentalHealthForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="tidak-ada" id="anxiety-tidak" data-testid="radio-anxiety-tidak-ada" />
                        <Label htmlFor="anxiety-tidak" className="cursor-pointer">Tidak ada kecemasan</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="ringan" id="anxiety-ringan" data-testid="radio-anxiety-ringan" />
                        <Label htmlFor="anxiety-ringan" className="cursor-pointer">Ringan (kadang khawatir)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sedang" id="anxiety-sedang" data-testid="radio-anxiety-sedang" />
                        <Label htmlFor="anxiety-sedang" className="cursor-pointer">Sedang (sering khawatir)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="tinggi" id="anxiety-tinggi" data-testid="radio-anxiety-tinggi" />
                        <Label htmlFor="anxiety-tinggi" className="cursor-pointer">Tinggi (sangat khawatir dan cemas)</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Dukungan dari keluarga dan teman:</Label>
                <Controller
                  name="supportSystem"
                  control={mentalHealthForm.control}
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="sangat-baik" id="support-sangat-baik" data-testid="radio-support-sangat-baik" />
                        <Label htmlFor="support-sangat-baik" className="cursor-pointer">Sangat baik (selalu ada dukungan)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="baik" id="support-baik" data-testid="radio-support-baik" />
                        <Label htmlFor="support-baik" className="cursor-pointer">Baik (umumnya supportif)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="cukup" id="support-cukup" data-testid="radio-support-cukup" />
                        <Label htmlFor="support-cukup" className="cursor-pointer">Cukup (kadang ada dukungan)</Label>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <RadioGroupItem value="kurang" id="support-kurang" data-testid="radio-support-kurang" />
                        <Label htmlFor="support-kurang" className="cursor-pointer">Kurang (sedikit atau tidak ada dukungan)</Label>
                      </label>
                    </RadioGroup>
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Keluhan atau kekhawatiran lainnya (opsional):</Label>
                <Controller
                  name="additionalConcerns"
                  control={mentalHealthForm.control}
                  render={({ field }) => (
                    <Textarea 
                      {...field}
                      placeholder="Sampaikan keluhan atau kekhawatiran lain yang ingin Anda diskusikan dengan dokter..."
                      className="mt-2"
                    />
                  )}
                />
              </div>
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
          <BackButton fallbackPath="/patient" variant="dark" onBack={handleBack} />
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

            {/* Sticky footer untuk tombol navigasi */}
            <div className="sticky bottom-0 bg-gradient-to-t from-white to-white/70 backdrop-blur pb-[calc(env(safe-area-inset-bottom,0)+8px)] pt-2 z-30 -mx-6 -mb-6 px-6 pb-6">
              <div className="flex justify-between mt-8">
                {currentStep > 1 && (
                  <Button 
                    variant="outline"
                    onClick={prevStep}
                    className="border-sihat-blue text-sihat-blue hover:bg-sihat-blue hover:text-white"
                    ariaLabel="Kembali ke langkah sebelumnya"
                    data-testid="button-previous"
                  >
                    Sebelumnya
                  </Button>
                )}
                {currentStep === 1 && (
                  <div></div>
                )}
                <Button 
                  onClick={nextStep}
                  loading={submitMutation.isPending}
                  className="bg-sihat-blue hover:bg-sihat-dark-blue text-white"
                  variant="solid"
                  ariaLabel={currentStep === TOTAL_STEPS ? "Kirim kuesioner" : "Lanjut ke langkah berikutnya"}
                  rightIcon={currentStep === TOTAL_STEPS ? <CheckCircle className="w-4 h-4" /> : undefined}
                  data-testid="button-next"
                >
                  {currentStep === TOTAL_STEPS ? "Kirim Kuesioner" : "Lanjut"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      {/* Floating Sihat Button */}
      <SihatFab />
    </div>
  );
}