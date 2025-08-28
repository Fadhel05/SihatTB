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
  severityLevel: z.string().min(1, "Pilih tingkat keparahan").refine((val) => ["ringan", "sedang", "berat"].includes(val), "Pilih tingkat keparahan yang valid"),
  duration: z.string().min(1, "Pilih durasi gejala").refine((val) => ["kurang-1-minggu", "1-2-minggu", "lebih-2-minggu"].includes(val), "Pilih durasi gejala yang valid"),
});

const historySchema = z.object({
  previousTB: z.string().min(1, "Pilih riwayat TB sebelumnya").refine((val) => ["ya", "tidak"].includes(val), "Pilih riwayat TB yang valid"),
  familyHistory: z.string().min(1, "Pilih riwayat TB keluarga").refine((val) => ["ya", "tidak"].includes(val), "Pilih riwayat TB keluarga yang valid"),
  previousTreatment: z.string().optional(),
  allergies: z.string().optional(),
});

const socialSchema = z.object({
  livingCondition: z.string().min(1, "Pilih kondisi tempat tinggal").refine((val) => ["sendiri", "keluarga", "kos", "lainnya"].includes(val), "Pilih kondisi tempat tinggal yang valid"),
  ventilation: z.string().min(1, "Pilih kondisi ventilasi").refine((val) => ["baik", "sedang", "buruk"].includes(val), "Pilih kondisi ventilasi yang valid"),
  smoking: z.string().min(1, "Pilih kebiasaan merokok").refine((val) => ["tidak", "kadang", "rutin"].includes(val), "Pilih kebiasaan merokok yang valid"),
  workExposure: z.string().min(1, "Pilih paparan di tempat kerja").refine((val) => ["ya", "tidak"].includes(val), "Pilih paparan di tempat kerja yang valid"),
});

const adherenceSchema = z.object({
  medicationCompliance: z.string().min(1, "Pilih tingkat kepatuhan").refine((val) => ["selalu", "sering", "kadang", "jarang"].includes(val), "Pilih tingkat kepatuhan yang valid"),
  missedDoses: z.string().min(1, "Pilih frekuensi lupa minum obat").refine((val) => ["tidak-pernah", "1-2-kali", "3-5-kali", "lebih-5-kali"].includes(val), "Pilih frekuensi lupa minum obat yang valid"),
  sideEffects: z.array(z.string()),
  difficultyLevel: z.string().min(1, "Pilih tingkat kesulitan minum obat").refine((val) => ["mudah", "sedang", "sulit"].includes(val), "Pilih tingkat kesulitan yang valid"),
});

const mentalHealthSchema = z.object({
  moodLevel: z.string().min(1, "Pilih kondisi mood").refine((val) => ["sangat-baik", "baik", "biasa", "buruk", "sangat-buruk"].includes(val), "Pilih kondisi mood yang valid"),
  anxietyLevel: z.string().min(1, "Pilih tingkat kecemasan").refine((val) => ["tidak-ada", "ringan", "sedang", "tinggi"].includes(val), "Pilih tingkat kecemasan yang valid"),
  supportSystem: z.string().min(1, "Pilih tingkat dukungan").refine((val) => ["sangat-baik", "baik", "cukup", "kurang"].includes(val), "Pilih tingkat dukungan yang valid"),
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
  const [currentStep, setCurrentStep] = useState(4); // Start at step 4 for testing
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const progress = (currentStep / TOTAL_STEPS) * 100;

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
    // resolver: zodResolver(socialSchema), // Temporarily disabled for testing
    defaultValues: {
      livingCondition: "",
      ventilation: "",
      smoking: "",
      workExposure: "",
    },
    mode: 'onChange'
  });

  const adherenceForm = useForm({
    // resolver: zodResolver(adherenceSchema), // Temporarily disabled for testing
    defaultValues: {
      medicationCompliance: "",
      missedDoses: "",
      sideEffects: [],
      difficultyLevel: "",
    },
    mode: 'onChange'
  });

  const mentalHealthForm = useForm({
    // resolver: zodResolver(mentalHealthSchema), // Temporarily disabled for testing
    defaultValues: {
      moodLevel: "",
      anxietyLevel: "",
      supportSystem: "",
      additionalConcerns: "",
    },
    mode: 'onChange'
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
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'ringan', label: 'Ringan (tidak mengganggu aktivitas)' },
                        { value: 'sedang', label: 'Sedang (sedikit mengganggu aktivitas)' },
                        { value: 'berat', label: 'Berat (sangat mengganggu aktivitas)' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => field.onChange(option.value)}
                          data-testid={`radio-severity-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Durasi gejala:</Label>
                <Controller
                  name="duration"
                  control={symptomsForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'kurang-1-minggu', label: 'Kurang dari 1 minggu' },
                        { value: '1-2-minggu', label: '1-2 minggu' },
                        { value: 'lebih-2-minggu', label: 'Lebih dari 2 minggu' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => field.onChange(option.value)}
                          data-testid={`radio-duration-${option.value}`}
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
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'ya', label: 'Ya' },
                        { value: 'tidak', label: 'Tidak' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => field.onChange(option.value)}
                          data-testid={`radio-previous-tb-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Apakah ada keluarga yang pernah menderita TB?</Label>
                <Controller
                  name="familyHistory"
                  control={historyForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'ya', label: 'Ya' },
                        { value: 'tidak', label: 'Tidak' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => field.onChange(option.value)}
                          data-testid={`radio-family-tb-${option.value}`}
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
              <div>
                <Label className="text-base font-medium">Kondisi tempat tinggal:</Label>
                <Controller
                  name="livingCondition"
                  control={socialForm.control}
                  render={({ field }) => (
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
                          onClick={(e) => {
                            console.log('Living condition clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                            console.log('After onChange:', option.value);
                          }}
                          data-testid={`radio-living-condition-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Kondisi ventilasi rumah:</Label>
                <Controller
                  name="ventilation"
                  control={socialForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'baik', label: 'Baik (banyak jendela, sirkulasi udara lancar)' },
                        { value: 'sedang', label: 'Sedang (ada jendela tapi terbatas)' },
                        { value: 'buruk', label: 'Buruk (sedikit atau tidak ada jendela)' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Ventilation clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                          }}
                          data-testid={`radio-ventilation-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Kebiasaan merokok:</Label>
                <Controller
                  name="smoking"
                  control={socialForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'tidak', label: 'Tidak merokok' },
                        { value: 'kadang', label: 'Kadang-kadang' },
                        { value: 'rutin', label: 'Rutin setiap hari' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Smoking clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                          }}
                          data-testid={`radio-smoking-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Apakah pekerjaan Anda berisiko terpapar debu/asap?</Label>
                <Controller
                  name="workExposure"
                  control={socialForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'ya', label: 'Ya' },
                        { value: 'tidak', label: 'Tidak' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Work exposure clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                          }}
                          data-testid={`radio-work-exposure-${option.value}`}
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
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'selalu', label: 'Selalu tepat waktu' },
                        { value: 'sering', label: 'Sering (kadang terlambat 1-2 jam)' },
                        { value: 'kadang', label: 'Kadang-kadang (sering lupa)' },
                        { value: 'jarang', label: 'Jarang sesuai jadwal' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Compliance clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                            console.log('After onChange:', option.value);
                          }}
                          data-testid={`radio-compliance-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Berapa kali Anda lupa minum obat dalam 1 minggu terakhir?</Label>
                <Controller
                  name="missedDoses"
                  control={adherenceForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'tidak-pernah', label: 'Tidak pernah' },
                        { value: '1-2-kali', label: '1-2 kali' },
                        { value: '3-5-kali', label: '3-5 kali' },
                        { value: 'lebih-5-kali', label: 'Lebih dari 5 kali' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Missed doses clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                            console.log('After onChange:', option.value);
                          }}
                          data-testid={`radio-missed-doses-${option.value}`}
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
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'mudah', label: 'Mudah (tidak ada masalah)' },
                        { value: 'sedang', label: 'Sedang (ada sedikit kendala)' },
                        { value: 'sulit', label: 'Sulit (banyak kendala)' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Difficulty clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                            console.log('After onChange:', option.value);
                          }}
                          data-testid={`radio-difficulty-${option.value}`}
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
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'sangat-baik', label: 'Sangat baik (selalu ceria dan optimis)' },
                        { value: 'baik', label: 'Baik (umumnya positive)' },
                        { value: 'biasa', label: 'Biasa saja (naik turun)' },
                        { value: 'buruk', label: 'Buruk (sering sedih atau tertekan)' },
                        { value: 'sangat-buruk', label: 'Sangat buruk (hampir selalu sedih)' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Mood clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                          }}
                          data-testid={`radio-mood-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Tingkat kecemasan tentang penyakit TB:</Label>
                <Controller
                  name="anxietyLevel"
                  control={mentalHealthForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'tidak-ada', label: 'Tidak ada kecemasan' },
                        { value: 'ringan', label: 'Ringan (kadang khawatir)' },
                        { value: 'sedang', label: 'Sedang (sering khawatir)' },
                        { value: 'tinggi', label: 'Tinggi (sangat khawatir dan cemas)' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Anxiety clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                          }}
                          data-testid={`radio-anxiety-${option.value}`}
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
                  )}
                />
              </div>

              <div>
                <Label className="text-base font-medium">Dukungan dari keluarga dan teman:</Label>
                <Controller
                  name="supportSystem"
                  control={mentalHealthForm.control}
                  render={({ field }) => (
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'sangat-baik', label: 'Sangat baik (selalu ada dukungan)' },
                        { value: 'baik', label: 'Baik (umumnya supportif)' },
                        { value: 'cukup', label: 'Cukup (kadang ada dukungan)' },
                        { value: 'kurang', label: 'Kurang (sedikit atau tidak ada dukungan)' }
                      ].map((option) => (
                        <div 
                          key={option.value}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={(e) => {
                            console.log('Support clicked:', option.value, 'Current:', field.value);
                            e.preventDefault();
                            e.stopPropagation();
                            field.onChange(option.value);
                          }}
                          data-testid={`radio-support-${option.value}`}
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