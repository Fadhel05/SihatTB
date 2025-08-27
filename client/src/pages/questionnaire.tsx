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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { OptionTile, OptionGroup } from '@/components/forms/OptionTile';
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
  const [currentStep, setCurrentStep] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const progress = (currentStep / TOTAL_STEPS) * 100;

  // Forms for each step
  const symptomsForm = useForm({
    resolver: zodResolver(symptomsSchema),
    defaultValues: {
      symptoms: [],
      severityLevel: undefined,
      duration: undefined,
    },
  });

  const historyForm = useForm({
    resolver: zodResolver(historySchema),
    defaultValues: {
      previousTB: undefined,
      familyHistory: undefined,
      previousTreatment: "",
      allergies: "",
    },
  });

  const socialForm = useForm({
    resolver: zodResolver(socialSchema),
    defaultValues: {
      livingCondition: undefined,
      ventilation: undefined,
      smoking: undefined,
      workExposure: undefined,
    },
  });

  const adherenceForm = useForm({
    resolver: zodResolver(adherenceSchema),
    defaultValues: {
      medicationCompliance: undefined,
      missedDoses: undefined,
      sideEffects: [],
      difficultyLevel: undefined,
    },
  });

  const mentalHealthForm = useForm({
    resolver: zodResolver(mentalHealthSchema),
    defaultValues: {
      moodLevel: undefined,
      anxietyLevel: undefined,
      supportSystem: undefined,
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
      return apiRequest("/api/questionnaire", {
        method: "POST",
        body: JSON.stringify(data),
      });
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
            
            <Controller
              name="symptoms"
              control={symptomsForm.control}
              render={({ field }) => (
                <OptionGroup role="group" aria-labelledby="symptoms-label" className="mb-6">
                  {symptoms.map((symptom) => (
                    <OptionTile
                      key={symptom.id}
                      id={`symptom-${symptom.id}`}
                      type="checkbox"
                      name="symptoms"
                      value={symptom.id}
                      checked={field.value?.includes(symptom.id) || false}
                      onChange={(value, checked) => {
                        const updatedSymptoms = checked
                          ? [...(field.value || []), value]
                          : (field.value || []).filter((id: string) => id !== value);
                        field.onChange(updatedSymptoms);
                      }}
                      label={symptom.label}
                      icon={symptom.icon}
                      iconColor={symptom.color}
                      data-testid={`checkbox-symptom-${symptom.id}`}
                    />
                  ))}
                </OptionGroup>
              )}
            />

            <div className="space-y-4">
              <div>
                <Label id="severity-label" className="text-base font-medium">Tingkat keparahan gejala:</Label>
                <Controller
                  name="severityLevel"
                  control={symptomsForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="severity-label" className="mt-3">
                      <OptionTile
                        id="severity-ringan"
                        type="radio"
                        name="severityLevel"
                        value="ringan"
                        checked={field.value === "ringan"}
                        onChange={(value) => field.onChange(value)}
                        label="Ringan (tidak mengganggu aktivitas)"
                        data-testid="radio-severity-ringan"
                      />
                      <OptionTile
                        id="severity-sedang"
                        type="radio"
                        name="severityLevel"
                        value="sedang"
                        checked={field.value === "sedang"}
                        onChange={(value) => field.onChange(value)}
                        label="Sedang (sedikit mengganggu aktivitas)"
                        data-testid="radio-severity-sedang"
                      />
                      <OptionTile
                        id="severity-berat"
                        type="radio"
                        name="severityLevel"
                        value="berat"
                        checked={field.value === "berat"}
                        onChange={(value) => field.onChange(value)}
                        label="Berat (sangat mengganggu aktivitas)"
                        data-testid="radio-severity-berat"
                      />
                    </OptionGroup>
                  )}
                />
              </div>

              <div>
                <Label id="duration-label" className="text-base font-medium">Durasi gejala:</Label>
                <Controller
                  name="duration"
                  control={symptomsForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="duration-label" className="mt-3">
                      <OptionTile
                        id="duration-kurang-1-minggu"
                        type="radio"
                        name="duration"
                        value="kurang-1-minggu"
                        checked={field.value === "kurang-1-minggu"}
                        onChange={(value) => field.onChange(value)}
                        label="Kurang dari 1 minggu"
                        data-testid="radio-duration-kurang-1-minggu"
                      />
                      <OptionTile
                        id="duration-1-2-minggu"
                        type="radio"
                        name="duration"
                        value="1-2-minggu"
                        checked={field.value === "1-2-minggu"}
                        onChange={(value) => field.onChange(value)}
                        label="1-2 minggu"
                        data-testid="radio-duration-1-2-minggu"
                      />
                      <OptionTile
                        id="duration-lebih-2-minggu"
                        type="radio"
                        name="duration"
                        value="lebih-2-minggu"
                        checked={field.value === "lebih-2-minggu"}
                        onChange={(value) => field.onChange(value)}
                        label="Lebih dari 2 minggu"
                        data-testid="radio-duration-lebih-2-minggu"
                      />
                    </OptionGroup>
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
                <Label id="prev-tb-label" className="text-base font-medium">Apakah Anda pernah menderita TB sebelumnya?</Label>
                <Controller
                  name="previousTB"
                  control={historyForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="prev-tb-label" className="mt-3">
                      <OptionTile
                        id="prev-tb-ya"
                        type="radio"
                        name="previousTB"
                        value="ya"
                        checked={field.value === "ya"}
                        onChange={(value) => field.onChange(value)}
                        label="Ya"
                        data-testid="radio-prev-tb-ya"
                      />
                      <OptionTile
                        id="prev-tb-tidak"
                        type="radio"
                        name="previousTB"
                        value="tidak"
                        checked={field.value === "tidak"}
                        onChange={(value) => field.onChange(value)}
                        label="Tidak"
                        data-testid="radio-prev-tb-tidak"
                      />
                    </OptionGroup>
                  )}
                />
              </div>

              <div>
                <Label id="family-tb-label" className="text-base font-medium">Apakah ada keluarga yang pernah menderita TB?</Label>
                <Controller
                  name="familyHistory"
                  control={historyForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="family-tb-label" className="mt-3">
                      <OptionTile
                        id="family-tb-ya"
                        type="radio"
                        name="familyHistory"
                        value="ya"
                        checked={field.value === "ya"}
                        onChange={(value) => field.onChange(value)}
                        label="Ya"
                        data-testid="radio-family-tb-ya"
                      />
                      <OptionTile
                        id="family-tb-tidak"
                        type="radio"
                        name="familyHistory"
                        value="tidak"
                        checked={field.value === "tidak"}
                        onChange={(value) => field.onChange(value)}
                        label="Tidak"
                        data-testid="radio-family-tb-tidak"
                      />
                    </OptionGroup>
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
                <Label id="living-label" className="text-base font-medium">Kondisi tempat tinggal:</Label>
                <Controller
                  name="livingCondition"
                  control={socialForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="living-label" className="mt-3">
                      <OptionTile
                        id="living-sendiri"
                        type="radio"
                        name="livingCondition"
                        value="sendiri"
                        checked={field.value === "sendiri"}
                        onChange={(value) => field.onChange(value)}
                        label="Tinggal sendiri"
                        data-testid="radio-living-sendiri"
                      />
                      <OptionTile
                        id="living-keluarga"
                        type="radio"
                        name="livingCondition"
                        value="keluarga"
                        checked={field.value === "keluarga"}
                        onChange={(value) => field.onChange(value)}
                        label="Tinggal dengan keluarga"
                        data-testid="radio-living-keluarga"
                      />
                      <OptionTile
                        id="living-kos"
                        type="radio"
                        name="livingCondition"
                        value="kos"
                        checked={field.value === "kos"}
                        onChange={(value) => field.onChange(value)}
                        label="Tinggal di kos/kontrakan"
                        data-testid="radio-living-kos"
                      />
                      <OptionTile
                        id="living-lainnya"
                        type="radio"
                        name="livingCondition"
                        value="lainnya"
                        checked={field.value === "lainnya"}
                        onChange={(value) => field.onChange(value)}
                        label="Lainnya"
                        data-testid="radio-living-lainnya"
                      />
                    </OptionGroup>
                  )}
                />
              </div>

              <div>
                <Label id="ventilation-label" className="text-base font-medium">Kondisi ventilasi rumah:</Label>
                <Controller
                  name="ventilation"
                  control={socialForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="ventilation-label" className="mt-3">
                      <OptionTile
                        id="vent-baik"
                        type="radio"
                        name="ventilation"
                        value="baik"
                        checked={field.value === "baik"}
                        onChange={(value) => field.onChange(value)}
                        label="Baik (banyak jendela, sirkulasi udara lancar)"
                        data-testid="radio-vent-baik"
                      />
                      <OptionTile
                        id="vent-sedang"
                        type="radio"
                        name="ventilation"
                        value="sedang"
                        checked={field.value === "sedang"}
                        onChange={(value) => field.onChange(value)}
                        label="Sedang (ada jendela tapi terbatas)"
                        data-testid="radio-vent-sedang"
                      />
                      <OptionTile
                        id="vent-buruk"
                        type="radio"
                        name="ventilation"
                        value="buruk"
                        checked={field.value === "buruk"}
                        onChange={(value) => field.onChange(value)}
                        label="Buruk (sedikit atau tidak ada jendela)"
                        data-testid="radio-vent-buruk"
                      />
                    </OptionGroup>
                  )}
                />
              </div>

              <div>
                <Label id="smoking-label" className="text-base font-medium">Kebiasaan merokok:</Label>
                <Controller
                  name="smoking"
                  control={socialForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="smoking-label" className="mt-3">
                      <OptionTile
                        id="smoke-tidak"
                        type="radio"
                        name="smoking"
                        value="tidak"
                        checked={field.value === "tidak"}
                        onChange={(value) => field.onChange(value)}
                        label="Tidak merokok"
                        data-testid="radio-smoke-tidak"
                      />
                      <OptionTile
                        id="smoke-kadang"
                        type="radio"
                        name="smoking"
                        value="kadang"
                        checked={field.value === "kadang"}
                        onChange={(value) => field.onChange(value)}
                        label="Kadang-kadang"
                        data-testid="radio-smoke-kadang"
                      />
                      <OptionTile
                        id="smoke-rutin"
                        type="radio"
                        name="smoking"
                        value="rutin"
                        checked={field.value === "rutin"}
                        onChange={(value) => field.onChange(value)}
                        label="Rutin setiap hari"
                        data-testid="radio-smoke-rutin"
                      />
                    </OptionGroup>
                  )}
                />
              </div>

              <div>
                <Label id="work-exposure-label" className="text-base font-medium">Apakah pekerjaan Anda berisiko terpapar debu/asap?</Label>
                <Controller
                  name="workExposure"
                  control={socialForm.control}
                  render={({ field }) => (
                    <OptionGroup role="radiogroup" aria-labelledby="work-exposure-label" className="mt-3">
                      <OptionTile
                        id="work-ya"
                        type="radio"
                        name="workExposure"
                        value="ya"
                        checked={field.value === "ya"}
                        onChange={(value) => field.onChange(value)}
                        label="Ya"
                        data-testid="radio-work-ya"
                      />
                      <OptionTile
                        id="work-tidak"
                        type="radio"
                        name="workExposure"
                        value="tidak"
                        checked={field.value === "tidak"}
                        onChange={(value) => field.onChange(value)}
                        label="Tidak"
                        data-testid="radio-work-tidak"
                      />
                    </OptionGroup>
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
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="selalu" id="comp-selalu" />
                        <Label htmlFor="comp-selalu">Selalu tepat waktu</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sering" id="comp-sering" />
                        <Label htmlFor="comp-sering">Sering (kadang terlambat 1-2 jam)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="kadang" id="comp-kadang" />
                        <Label htmlFor="comp-kadang">Kadang-kadang (sering lupa)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="jarang" id="comp-jarang" />
                        <Label htmlFor="comp-jarang">Jarang sesuai jadwal</Label>
                      </div>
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
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tidak-pernah" id="miss-tidak" />
                        <Label htmlFor="miss-tidak">Tidak pernah</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="1-2-kali" id="miss-1-2" />
                        <Label htmlFor="miss-1-2">1-2 kali</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="3-5-kali" id="miss-3-5" />
                        <Label htmlFor="miss-3-5">3-5 kali</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="lebih-5-kali" id="miss-lebih-5" />
                        <Label htmlFor="miss-lebih-5">Lebih dari 5 kali</Label>
                      </div>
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
                        <label className="flex items-center space-x-2">
                          <Checkbox 
                            checked={field.value?.includes(effect) || false}
                            onCheckedChange={(checked) => {
                              const updatedEffects = checked
                                ? [...(field.value || []), effect]
                                : (field.value || []).filter((e: string) => e !== effect);
                              field.onChange(updatedEffects);
                            }}
                          />
                          <span className="text-sm">{effect}</span>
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
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="mudah" id="diff-mudah" />
                        <Label htmlFor="diff-mudah">Mudah (tidak ada masalah)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sedang" id="diff-sedang" />
                        <Label htmlFor="diff-sedang">Sedang (ada sedikit kendala)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sulit" id="diff-sulit" />
                        <Label htmlFor="diff-sulit">Sulit (banyak kendala)</Label>
                      </div>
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
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sangat-baik" id="mood-sangat-baik" />
                        <Label htmlFor="mood-sangat-baik">Sangat baik (selalu ceria dan optimis)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="baik" id="mood-baik" />
                        <Label htmlFor="mood-baik">Baik (umumnya positive)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="biasa" id="mood-biasa" />
                        <Label htmlFor="mood-biasa">Biasa saja (naik turun)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="buruk" id="mood-buruk" />
                        <Label htmlFor="mood-buruk">Buruk (sering sedih atau tertekan)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sangat-buruk" id="mood-sangat-buruk" />
                        <Label htmlFor="mood-sangat-buruk">Sangat buruk (hampir selalu sedih)</Label>
                      </div>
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
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tidak-ada" id="anxiety-tidak" />
                        <Label htmlFor="anxiety-tidak">Tidak ada kecemasan</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="ringan" id="anxiety-ringan" />
                        <Label htmlFor="anxiety-ringan">Ringan (kadang khawatir)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sedang" id="anxiety-sedang" />
                        <Label htmlFor="anxiety-sedang">Sedang (sering khawatir)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tinggi" id="anxiety-tinggi" />
                        <Label htmlFor="anxiety-tinggi">Tinggi (sangat khawatir dan cemas)</Label>
                      </div>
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
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sangat-baik" id="support-sangat-baik" />
                        <Label htmlFor="support-sangat-baik">Sangat baik (selalu ada dukungan)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="baik" id="support-baik" />
                        <Label htmlFor="support-baik">Baik (umumnya supportif)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="cukup" id="support-cukup" />
                        <Label htmlFor="support-cukup">Cukup (kadang ada dukungan)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="kurang" id="support-kurang" />
                        <Label htmlFor="support-kurang">Kurang (sedikit atau tidak ada dukungan)</Label>
                      </div>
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

            {/* Sticky footer untuk tombol navigasi - PERBAIKAN POINTER EVENTS */}
            <div className="sticky bottom-0 pointer-events-none z-30 -mx-6 -mb-6">
              {/* Gradient overlay tanpa pointer events */}
              <div className="absolute inset-0 bg-gradient-to-t from-white to-white/70 backdrop-blur pointer-events-none" />
              
              {/* Container tombol dengan pointer events aktif */}
              <div className="relative pointer-events-auto flex justify-between mt-8 px-6 pb-[calc(env(safe-area-inset-bottom,0)+8px)] pt-2">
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