import { 
  type Profile, 
  type InsertProfile,
  type Doctor,
  type InsertDoctor,
  type Patient,
  type InsertPatient,
  type Regimen,
  type InsertRegimen,
  type Medication,
  type InsertMedication,
  type Complaint,
  type InsertComplaint,
  type LabResult,
  type InsertLabResult,
  type Appointment,
  type InsertAppointment,
  type EducationPost,
  type InsertEducationPost,
  type QuestionnaireResponse,
  type InsertQuestionnaireResponse,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Profile operations
  getProfile(id: string): Promise<Profile | undefined>;
  getProfileByEmail(email: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(id: string, profile: Partial<Profile>): Promise<Profile>;
  
  // Doctor operations
  getDoctor(userId: string): Promise<Doctor | undefined>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;
  
  // Patient operations
  getPatient(id: string): Promise<Patient | undefined>;
  getPatientByUserId(userId: string): Promise<Patient | undefined>;
  getPatientsByDoctorId(doctorId: string): Promise<Patient[]>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<Patient>): Promise<Patient>;
  
  // Regimen operations
  getActiveRegimenByPatientId(patientId: string): Promise<Regimen | undefined>;
  getRegimensByPatientId(patientId: string): Promise<Regimen[]>;
  createRegimen(regimen: InsertRegimen): Promise<Regimen>;
  updateRegimen(id: string, regimen: Partial<Regimen>): Promise<Regimen>;
  
  // Medication operations
  getMedicationsByRegimenId(regimenId: string): Promise<Medication[]>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  
  // Complaint operations
  getComplaintsByPatientId(patientId: string): Promise<Complaint[]>;
  getComplaintsByDoctorId(doctorId: string): Promise<Complaint[]>;
  getComplaintsByUserId(userId: string): Promise<Complaint[]>;
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  createComplaintForUser(complaint: { patient_user_id: string; title: string; description: string; status: "pending" | "triaged" | "resolved" }): Promise<Complaint>;
  updateComplaint(id: string, complaint: Partial<Complaint>): Promise<Complaint>;
  
  // Lab Result operations
  getLabResultsByPatientId(patientId: string): Promise<LabResult[]>;
  createLabResult(labResult: InsertLabResult): Promise<LabResult>;
  
  // Appointment operations
  getAppointmentsByPatientId(patientId: string): Promise<Appointment[]>;
  getAppointmentsByDoctorId(doctorId: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment>;
  
  // Education Post operations
  getEducationPosts(category?: string): Promise<EducationPost[]>;
  getEducationPost(id: string): Promise<EducationPost | undefined>;
  createEducationPost(post: InsertEducationPost): Promise<EducationPost>;
  updateEducationPost(id: string, post: Partial<EducationPost>): Promise<EducationPost>;
  
  // Questionnaire operations
  getQuestionnaire(id: string): Promise<QuestionnaireResponse | undefined>;
  getQuestionnairesByPatientId(patientId: string): Promise<QuestionnaireResponse[]>;
  getQuestionnairesByDoctorId(doctorId: string): Promise<QuestionnaireResponse[]>;
  createQuestionnaire(questionnaire: InsertQuestionnaireResponse): Promise<QuestionnaireResponse>;
  updateQuestionnaire(id: string, questionnaire: Partial<QuestionnaireResponse>): Promise<QuestionnaireResponse>;
}

export class MemStorage implements IStorage {
  private profiles: Map<string, Profile>;
  private doctors: Map<string, Doctor>;
  private patients: Map<string, Patient>;
  private regimens: Map<string, Regimen>;
  private medications: Map<string, Medication>;
  private complaints: Map<string, Complaint>;
  private labResults: Map<string, LabResult>;
  private appointments: Map<string, Appointment>;
  private educationPosts: Map<string, EducationPost>;
  private questionnaires: Map<string, QuestionnaireResponse>;

  constructor() {
    this.profiles = new Map();
    this.doctors = new Map();
    this.patients = new Map();
    this.regimens = new Map();
    this.medications = new Map();
    this.complaints = new Map();
    this.labResults = new Map();
    this.appointments = new Map();
    this.educationPosts = new Map();
    this.questionnaires = new Map();
  }

  // Profile operations
  async getProfile(id: string): Promise<Profile | undefined> {
    return this.profiles.get(id);
  }

  async getProfileByEmail(email: string): Promise<Profile | undefined> {
    return Array.from(this.profiles.values()).find(p => p.email === email);
  }

  async createProfile(insertProfile: InsertProfile & { id?: string }): Promise<Profile> {
    const id = insertProfile.id || randomUUID();
    const profile: Profile = {
      ...insertProfile,
      id,
      role: insertProfile.role as "patient" | "doctor",
      full_name: insertProfile.full_name || null,
      phone: insertProfile.phone || null,
      city: insertProfile.city || null,
      avatar_url: insertProfile.avatar_url || null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.profiles.set(id, profile);
    return profile;
  }

  async updateProfile(id: string, profileUpdate: Partial<Profile>): Promise<Profile> {
    const existing = this.profiles.get(id);
    if (!existing) throw new Error('Profile not found');
    const updated = { ...existing, ...profileUpdate, updated_at: new Date() };
    this.profiles.set(id, updated);
    return updated;
  }

  // Doctor operations
  async getDoctor(userId: string): Promise<Doctor | undefined> {
    return Array.from(this.doctors.values()).find(d => d.user_id === userId);
  }

  async createDoctor(insertDoctor: InsertDoctor): Promise<Doctor> {
    const id = randomUUID();
    const doctor: Doctor = {
      ...insertDoctor,
      id,
      facility: insertDoctor.facility || null,
      sip: insertDoctor.sip || null,
      license_number: insertDoctor.license_number || null,
      specialization: insertDoctor.specialization || null,
      hospital: insertDoctor.hospital || null,
      created_at: new Date(),
    };
    this.doctors.set(id, doctor);
    return doctor;
  }

  // Patient operations
  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatientByUserId(userId: string): Promise<Patient | undefined> {
    return Array.from(this.patients.values()).find(p => p.user_id === userId);
  }

  async getPatientsByDoctorId(doctorId: string): Promise<Patient[]> {
    return Array.from(this.patients.values()).filter(p => p.doctor_id === doctorId);
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = {
      ...insertPatient,
      id,
      phone: insertPatient.phone || null,
      city: insertPatient.city || null,
      doctor_id: insertPatient.doctor_id || null,
      national_id: insertPatient.national_id || null,
      gender: insertPatient.gender as "male" | "female" | null,
      address: insertPatient.address || null,
      emergency_contact: insertPatient.emergency_contact || null,
      emergency_phone: insertPatient.emergency_phone || null,
      source: insertPatient.source || null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: string, patientUpdate: Partial<Patient>): Promise<Patient> {
    const existing = this.patients.get(id);
    if (!existing) throw new Error('Patient not found');
    const updated = { ...existing, ...patientUpdate, updated_at: new Date() };
    this.patients.set(id, updated);
    return updated;
  }

  // Regimen operations
  async getActiveRegimenByPatientId(patientId: string): Promise<Regimen | undefined> {
    return Array.from(this.regimens.values()).find(r => r.patient_id === patientId && r.is_active);
  }

  async getRegimensByPatientId(patientId: string): Promise<Regimen[]> {
    return Array.from(this.regimens.values())
      .filter(r => r.patient_id === patientId)
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async createRegimen(insertRegimen: InsertRegimen): Promise<Regimen> {
    const id = randomUUID();
    const regimen: Regimen = {
      ...insertRegimen,
      id,
      phase: insertRegimen.phase as "intensive" | "continuation",
      is_active: insertRegimen.is_active || null,
      created_at: new Date(),
    };
    this.regimens.set(id, regimen);
    return regimen;
  }

  async updateRegimen(id: string, regimenUpdate: Partial<Regimen>): Promise<Regimen> {
    const existing = this.regimens.get(id);
    if (!existing) throw new Error('Regimen not found');
    const updated = { ...existing, ...regimenUpdate };
    this.regimens.set(id, updated);
    return updated;
  }

  // Medication operations
  async getMedicationsByRegimenId(regimenId: string): Promise<Medication[]> {
    return Array.from(this.medications.values()).filter(m => m.regimen_id === regimenId);
  }

  async createMedication(insertMedication: InsertMedication): Promise<Medication> {
    const id = randomUUID();
    const medication: Medication = {
      ...insertMedication,
      id,
      schedule: insertMedication.schedule as string[],
      instructions: insertMedication.instructions || null,
      created_at: new Date(),
    };
    this.medications.set(id, medication);
    return medication;
  }

  // Complaint operations
  async getComplaintsByPatientId(patientId: string): Promise<Complaint[]> {
    return Array.from(this.complaints.values())
      .filter(c => c.patient_id === patientId)
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async getComplaintsByDoctorId(doctorId: string): Promise<Complaint[]> {
    const doctorPatients = await this.getPatientsByDoctorId(doctorId);
    const patientIds = doctorPatients.map(p => p.id);
    
    return Array.from(this.complaints.values())
      .filter(c => patientIds.includes(c.patient_id))
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async getComplaintsByUserId(userId: string): Promise<Complaint[]> {
    return Array.from(this.complaints.values())
      .filter(c => c.patient_user_id === userId)
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async createComplaint(insertComplaint: InsertComplaint): Promise<Complaint> {
    const id = randomUUID();
    const complaint: Complaint = {
      ...insertComplaint,
      id,
      status: 'new',
      doctor_response: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.complaints.set(id, complaint);
    return complaint;
  }

  async createComplaintForUser(complaint: { patient_user_id: string; title: string; description: string; status: "pending" | "triaged" | "resolved" }): Promise<Complaint> {
    const id = randomUUID();
    const newComplaint: Complaint = {
      ...complaint,
      id,
      doctor_user_id: null,
      doctor_response: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: new Date(),
      updated_at: new Date(),
    } as Complaint;
    this.complaints.set(id, newComplaint);
    return newComplaint;
  }

  async updateComplaint(id: string, complaintUpdate: Partial<Complaint>): Promise<Complaint> {
    const existing = this.complaints.get(id);
    if (!existing) throw new Error('Complaint not found');
    const updated = { ...existing, ...complaintUpdate, updated_at: new Date() };
    this.complaints.set(id, updated);
    return updated;
  }

  // Lab Result operations
  async getLabResultsByPatientId(patientId: string): Promise<LabResult[]> {
    return Array.from(this.labResults.values())
      .filter(l => l.patient_id === patientId)
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async createLabResult(insertLabResult: InsertLabResult): Promise<LabResult> {
    const id = randomUUID();
    const labResult: LabResult = {
      ...insertLabResult,
      id,
      kind: insertLabResult.kind as "AFB" | "CXR" | "GeneXpert" | "Culture" | "Blood",
      status: 'pending',
      result_text: insertLabResult.result_text || null,
      storage_path: insertLabResult.storage_path || null,
      signed_url: insertLabResult.signed_url || null,
      file_path: insertLabResult.file_path || null,
      source: insertLabResult.source || null,
      created_at: new Date(),
    };
    this.labResults.set(id, labResult);
    return labResult;
  }

  // Appointment operations
  async getAppointmentsByPatientId(patientId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values())
      .filter(a => a.patient_id === patientId)
      .sort((a, b) => (a.scheduled_at?.getTime() || 0) - (b.scheduled_at?.getTime() || 0));
  }

  async getAppointmentsByDoctorId(doctorId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values())
      .filter(a => a.doctor_id === doctorId)
      .sort((a, b) => (a.scheduled_at?.getTime() || 0) - (b.scheduled_at?.getTime() || 0));
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = randomUUID();
    const appointment: Appointment = {
      ...insertAppointment,
      id,
      status: 'scheduled',
      notes: insertAppointment.notes || null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async updateAppointment(id: string, appointmentUpdate: Partial<Appointment>): Promise<Appointment> {
    const existing = this.appointments.get(id);
    if (!existing) throw new Error('Appointment not found');
    const updated = { ...existing, ...appointmentUpdate, updated_at: new Date() };
    this.appointments.set(id, updated);
    return updated;
  }

  // Education Post operations
  async getEducationPosts(category?: string): Promise<EducationPost[]> {
    const posts = Array.from(this.educationPosts.values());
    if (category) {
      return posts.filter(p => p.category === category);
    }
    return posts.sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async getEducationPost(id: string): Promise<EducationPost | undefined> {
    return this.educationPosts.get(id);
  }

  async createEducationPost(insertPost: InsertEducationPost): Promise<EducationPost> {
    const id = randomUUID();
    const post: EducationPost = {
      ...insertPost,
      id,
      category: insertPost.category as "promotif" | "preventif" | "kuratif" | "rehabilitatif" | "community",
      cover_url: insertPost.cover_url || null,
      author_id: insertPost.author_id || null,
      is_published: insertPost.is_published || null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.educationPosts.set(id, post);
    return post;
  }

  async updateEducationPost(id: string, postUpdate: Partial<EducationPost>): Promise<EducationPost> {
    const existing = this.educationPosts.get(id);
    if (!existing) throw new Error('Education post not found');
    const updated = { ...existing, ...postUpdate, updated_at: new Date() };
    this.educationPosts.set(id, updated);
    return updated;
  }

  // Questionnaire operations
  async getQuestionnaire(id: string): Promise<QuestionnaireResponse | undefined> {
    return this.questionnaires.get(id);
  }

  async getQuestionnairesByPatientId(patientId: string): Promise<QuestionnaireResponse[]> {
    return Array.from(this.questionnaires.values())
      .filter(q => q.patient_id === patientId)
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async getQuestionnairesByDoctorId(doctorId: string): Promise<QuestionnaireResponse[]> {
    const doctorPatients = await this.getPatientsByDoctorId(doctorId);
    const patientIds = doctorPatients.map(p => p.id);
    
    return Array.from(this.questionnaires.values())
      .filter(q => patientIds.includes(q.patient_id))
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async createQuestionnaire(insertQuestionnaire: InsertQuestionnaireResponse): Promise<QuestionnaireResponse> {
    const id = randomUUID();
    const questionnaire: QuestionnaireResponse = {
      ...insertQuestionnaire,
      id,
      is_flagged: insertQuestionnaire.is_flagged || null,
      source: insertQuestionnaire.source || null,
      created_at: new Date(),
    };
    this.questionnaires.set(id, questionnaire);
    return questionnaire;
  }

  async updateQuestionnaire(id: string, questionnaireUpdate: Partial<QuestionnaireResponse>): Promise<QuestionnaireResponse> {
    const existing = this.questionnaires.get(id);
    if (!existing) throw new Error('Questionnaire not found');
    const updated = { ...existing, ...questionnaireUpdate };
    this.questionnaires.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();

// Add mock users for testing
const addMockUsers = async () => {
  try {
    // Create mock patient profiles with consistent IDs
    await storage.createProfile({
      id: 'patient-1',
      email: 'febriliantoyogiek@gmail.com',
      full_name: 'Yogiek Febrilianto',
      role: 'patient',
    });
    
    await storage.createProfile({
      id: 'patient-2',
      email: 'nabilaalyazhd@gmail.com',
      full_name: 'Nabila Alya Zahida',
      role: 'patient',
    });
    
    await storage.createProfile({
      id: 'patient-3',
      email: 'dyanatairdinaanthea@gmail.com',
      full_name: 'Dyanata Irdina Anthea',
      role: 'patient',
    });
    
    // Create mock doctor profile
    await storage.createProfile({
      id: 'doctor-1', 
      email: 'dr.sihat@hospital.com',
      full_name: 'Dr. Sihat Permana',
      role: 'doctor',
    });
    
    // Create patient data for the patient users
    const patient1 = await storage.createPatient({
      user_id: 'patient-1',
      doctor_id: 'doctor-1',
      name: 'Yogiek Febrilianto',
      full_name: 'Yogiek Febrilianto',
      nik: '3201234567890123',
      birth_date: '1995-03-12',
      gender: 'male',
      address: 'Jl. Merdeka No. 45, Bandung',
      phone: '081234567890',
      emergency_contact: 'Ibu Febrilianto',
      emergency_phone: '081234567891',
    });
    
    const patient2 = await storage.createPatient({
      user_id: 'patient-2',
      doctor_id: 'doctor-1',
      name: 'Nabila Alya Zahida',
      full_name: 'Nabila Alya Zahida',
      nik: '3201234567890124',
      birth_date: '1998-07-20',
      gender: 'female',
      address: 'Jl. Sudirman No. 88, Jakarta',
      phone: '081234567892',
      emergency_contact: 'Ayah Zahida',
      emergency_phone: '081234567893',
    });
    
    const patient3 = await storage.createPatient({
      user_id: 'patient-3',
      doctor_id: 'doctor-1',
      name: 'Dyanata Irdina Anthea',
      full_name: 'Dyanata Irdina Anthea',
      nik: '3201234567890125',
      birth_date: '1997-11-08',
      gender: 'female',
      address: 'Jl. Diponegoro No. 22, Yogyakarta',
      phone: '081234567894',
      emergency_contact: 'Keluarga Anthea',
      emergency_phone: '081234567895',
    });
    
    // Use patient1 as the default patient for creating regimen
    const patient = patient1;
    
    // Create active regimen for patient 1 (Yogiek)
    const regimen = await storage.createRegimen({
      patient_id: patient.id,
      name: 'TB Intensive Phase',
      phase: 'intensive',
      start_date: new Date(),
      end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
      is_active: true,
    });
    
    // Create medications for the regimen
    await storage.createMedication({
      regimen_id: regimen.id,
      name: 'Rifampin + Isoniazid + Ethambutol + Pyrazinamide',
      dosage: '600mg + 300mg + 800mg + 1500mg',
      frequency: '1x daily',
      schedule: ['08:00'],
      instructions: 'Diminum setelah makan pagi, hindari susu dan antasida',
    });
    
    console.log('Mock users and patient data added for testing');
  } catch (error) {
    console.log('Error adding mock data:', (error as Error).message);
  }
};

// Initialize mock users and education content
addMockUsers();
addEducationContent();

// Add education content
async function addEducationContent() {
  try {
    // Promotif posts
    await storage.createEducationPost({
      title: "Apa itu Tuberkulosis (TB)?",
      body: "Tuberkulosis (TB) adalah penyakit infeksi yang disebabkan oleh bakteri Mycobacterium tuberculosis. Penyakit ini paling sering menyerang paru-paru, namun dapat juga menyerang organ tubuh lainnya.\n\nTB merupakan salah satu dari 10 penyebab kematian tertinggi di dunia dan menjadi pembunuh utama akibat agen infeksi tunggal. Setiap tahun, sekitar 10 juta orang jatuh sakit karena TB.\n\nKabar baiknya, TB dapat disembuhkan dan dicegah. Dengan pengobatan yang tepat dan konsisten, tingkat kesembuhan TB mencapai 85-90%.",
      category: "promotif",
      author_id: "doctor-user-1",
    });
    
    await storage.createEducationPost({
      title: "Gejala-gejala TB yang Perlu Diwaspadai",
      body: "Mengenali gejala TB sejak dini sangat penting untuk mendapatkan pengobatan yang tepat. Gejala utama TB paru meliputi:\n\n1. Batuk berdahak selama 2-3 minggu atau lebih\n2. Dahak bercampur darah\n3. Sesak napas dan nyeri dada\n4. Badan lemas dan mudah lelah\n5. Nafsu makan menurun\n6. Berat badan turun tanpa sebab yang jelas\n7. Demam meriang lebih dari sebulan\n8. Berkeringat malam tanpa aktivitas\n\nJika Anda mengalami gejala-gejala tersebut, segera periksakan diri ke fasilitas kesehatan terdekat.",
      category: "promotif",
      author_id: "doctor-user-1",
    });
    
    // Preventif posts
    await storage.createEducationPost({
      title: "Cara Mencegah Penularan TB",
      body: "TB dapat menular melalui udara ketika penderita TB paru batuk, bersin, atau berbicara. Berikut cara mencegah penularan TB:\n\n1. **Untuk Penderita TB:**\n   - Tutup mulut dan hidung saat batuk/bersin\n   - Gunakan masker saat berinteraksi dengan orang lain\n   - Minum obat secara teratur sesuai anjuran dokter\n   - Jangan meludah sembarangan\n\n2. **Untuk Orang Sehat:**\n   - Hindari kontak dekat dengan penderita TB aktif\n   - Jaga kebersihan dan kesehatan tubuh\n   - Konsumsi makanan bergizi\n   - Rutin berolahraga\n   - Hindari rokok dan alkohol\n\nIngat, TB dapat dicegah dengan pola hidup sehat dan lingkungan yang bersih.",
      category: "preventif",
      author_id: "doctor-user-1",
    });
    
    // Kuratif posts
    await storage.createEducationPost({
      title: "Pentingnya Minum Obat TB Secara Teratur",
      body: "Pengobatan TB memerlukan konsistensi dan kedisiplinan tinggi. Mengapa minum obat secara teratur sangat penting?\n\n1. **Membunuh Bakteri TB Secara Tuntas**\n   Bakteri TB sangat kuat dan butuh waktu lama untuk mati. Pengobatan yang tidak teratur dapat membuat bakteri menjadi kebal (resisten).\n\n2. **Mencegah Kekambuhan**\n   TB yang tidak diobati sampai tuntas dapat kambuh dan menjadi lebih sulit disembuhkan.\n\n3. **Mencegah Penularan**\n   Dalam 2-4 minggu pengobatan yang teratur, penderita TB sudah tidak menular lagi.\n\n4. **Durasi Pengobatan:**\n   - Fase intensif: 2-3 bulan (minum obat setiap hari)\n   - Fase lanjutan: 4-6 bulan (minum obat 3x seminggu)\n\nJangan pernah berhenti minum obat meskipun sudah merasa sembuh!",
      category: "kuratif",
      author_id: "doctor-user-1",
    });
    
    // Rehabilitatif posts
    await storage.createEducationPost({
      title: "Pemulihan Setelah Pengobatan TB",
      body: "Setelah menyelesaikan pengobatan TB, proses pemulihan masih perlu perhatian khusus:\n\n1. **Pola Makan Sehat:**\n   - Konsumsi makanan tinggi protein\n   - Perbanyak buah dan sayuran\n   - Minum air putih yang cukup\n\n2. **Aktivitas Fisik:**\n   - Mulai dengan olahraga ringan\n   - Latihan pernapasan\n   - Hindari aktivitas berat di awal\n\n3. **Kontrol Rutin:**\n   - Periksa kesehatan secara berkala\n   - Pantau berat badan\n   - Perhatikan gejala kekambuhan\n\nPemulihan total membutuhkan waktu 3-6 bulan setelah pengobatan selesai.",
      category: "rehabilitatif",
      author_id: "doctor-user-1",
    });
    
    // Islamic health content
    await storage.createEducationPost({
      title: "Prinsip Kesehatan dalam Islam",
      body: "Islam memberikan panduan komprehensif tentang kesehatan yang mencakup aspek fisik, mental, dan spiritual:\n\n**1. Prinsip Tawakal dan Ikhtiar**\n\"Dan barangsiapa bertawakal kepada Allah, niscaya Allah akan mencukupkan (keperluan)nya.\" (QS. At-Talaq: 3)\n\nDalam pengobatan TB, kita diajarkan untuk:\n- Berikhtiar dengan minum obat teratur\n- Bertawakal kepada Allah atas hasil pengobatan\n- Tidak berputus asa dari rahmat Allah\n\n**2. Menjaga Kebersihan**\n\"Allah menyukai orang-orang yang bertaubat dan menyukai orang-orang yang mensucikan diri\" (QS. Al-Baqarah: 222)\n\nKebersihan dalam Islam meliputi:\n- Wudhu dan mandi secara teratur\n- Menjaga kebersihan lingkungan\n- Menghindari hal-hal yang najis\n\n**3. Pola Hidup Seimbang**\nRasulullah ﷺ bersabda: \"Tidak ada bejana yang lebih buruk diisi manusia selain perutnya\" (HR. Tirmidzi)\n\nPanduan makan dalam Islam:\n- Makan secukupnya (tidak berlebihan)\n- Memilih makanan halal dan thayyib\n- Berdoa sebelum dan sesudah makan",
      category: "promotif",
      author_id: "doctor-user-1",
    });
    
    await storage.createEducationPost({
      title: "Doa-doa Kesembuhan dalam Islam",
      body: "Islam mengajarkan banyak doa yang dapat diamalkan untuk memohon kesembuhan:\n\n**1. Doa Utama untuk Kesembuhan:**\n\nاللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ وَاشْفِ أَنْتَ الشَّافِي لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا\n\n\"Ya Allah, Tuhan manusia, hilangkanlah penyakit dan sembuhkanlah. Engkaulah Yang Maha Menyembuhkan, tidak ada kesembuhan kecuali kesembuhan dari-Mu, kesembuhan yang tidak meninggalkan penyakit\" (HR. Bukhari dan Muslim)\n\n**2. Doa Sebelum Minum Obat:**\n\nبِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ\n\n\"Dengan nama Allah yang tidak ada sesuatu yang dapat membahayakan bersama nama-Nya, baik di bumi maupun di langit. Dan Dia Maha Mendengar lagi Maha Mengetahui\" (HR. Abu Dawud)\n\n**3. Ayat Syifa (Penyembuhan):**\n\nوَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ\n\n\"Dan Kami turunkan dari Al-Quran suatu yang menjadi penyembuh dan rahmat bagi orang-orang yang beriman\" (QS. Al-Isra: 82)",
      category: "promotif",
      author_id: "doctor-user-1",
    });
    
    await storage.createEducationPost({
      title: "Panduan Puasa untuk Pasien TB",
      body: "Puasa adalah ibadah yang sangat dianjurkan dalam Islam, namun untuk pasien TB perlu pertimbangan khusus:\n\n**Hukum Puasa untuk Orang Sakit:**\n\nAllah SWT berfirman: \"Barangsiapa di antara kamu sakit atau dalam perjalanan, maka (iftarnya) dengan puasa sebanyak hari yang ditinggalkannya pada hari-hari lain\" (QS. Al-Baqarah: 185)\n\n**Kondisi yang Membolehkan Tidak Puasa:**\n1. Fase intensif pengobatan (2-3 bulan pertama)\n2. Kondisi TB berat dengan gejala sesak napas\n3. Efek samping obat yang berat\n4. Penurunan berat badan drastis\n\n**Panduan Puasa untuk Pasien TB Stabil:**\n1. **Konsultasi dengan Dokter:** Selalu konsultasikan terlebih dahulu\n2. **Penyesuaian Jadwal Obat:** Ubah menjadi 2x sehari (sahur dan berbuka)\n3. **Monitor Kondisi:** Perhatikan tanda-tanda lemas berlebihan\n4. **Berbuka Jika Diperlukan:** Jangan memaksakan diri\n\n**Doa Niat Puasa:**\n\nنَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَذِهِ السَّنَةِ لِلَّهِ تَعَالَى\n\n\"Saya niat puasa besok untuk menunaikan fardhu bulan Ramadan tahun ini karena Allah Ta'ala\"\n\nIngat, menjaga kesehatan adalah amanah Allah yang harus dijaga dengan baik.",
      category: "preventif",
      author_id: "doctor-user-1",
    });
    
    console.log('Education content added successfully');
  } catch (error) {
    console.log('Error adding education content:', (error as Error).message);
  }
}
