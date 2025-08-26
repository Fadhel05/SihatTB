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
  type Questionnaire,
  type InsertQuestionnaire,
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
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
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
  getQuestionnaire(id: string): Promise<Questionnaire | undefined>;
  getQuestionnairesByPatientId(patientId: string): Promise<Questionnaire[]>;
  getQuestionnairesByDoctorId(doctorId: string): Promise<Questionnaire[]>;
  createQuestionnaire(questionnaire: InsertQuestionnaire): Promise<Questionnaire>;
  updateQuestionnaire(id: string, questionnaire: Partial<Questionnaire>): Promise<Questionnaire>;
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
  private questionnaires: Map<string, Questionnaire>;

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

  async createComplaint(insertComplaint: InsertComplaint): Promise<Complaint> {
    const id = randomUUID();
    const complaint: Complaint = {
      ...insertComplaint,
      id,
      status: 'new',
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.complaints.set(id, complaint);
    return complaint;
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
      status: 'pending',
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
      is_published: true,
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
  async getQuestionnaire(id: string): Promise<Questionnaire | undefined> {
    return this.questionnaires.get(id);
  }

  async getQuestionnairesByPatientId(patientId: string): Promise<Questionnaire[]> {
    return Array.from(this.questionnaires.values())
      .filter(q => q.patient_id === patientId)
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async getQuestionnairesByDoctorId(doctorId: string): Promise<Questionnaire[]> {
    const doctorPatients = await this.getPatientsByDoctorId(doctorId);
    const patientIds = doctorPatients.map(p => p.id);
    
    return Array.from(this.questionnaires.values())
      .filter(q => patientIds.includes(q.patient_id))
      .sort((a, b) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0));
  }

  async createQuestionnaire(insertQuestionnaire: InsertQuestionnaire): Promise<Questionnaire> {
    const id = randomUUID();
    const questionnaire: Questionnaire = {
      ...insertQuestionnaire,
      id,
      created_at: new Date(),
    };
    this.questionnaires.set(id, questionnaire);
    return questionnaire;
  }

  async updateQuestionnaire(id: string, questionnaireUpdate: Partial<Questionnaire>): Promise<Questionnaire> {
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
    // Create mock patient profile
    await storage.createProfile({
      id: 'patient-user-1',
      email: 'sari.patient@email.com',
      full_name: 'Sari Maharani',
      role: 'patient',
    });
    
    // Create mock doctor profile
    await storage.createProfile({
      id: 'doctor-user-1', 
      email: 'dr.sihat@hospital.com',
      full_name: 'Dr. Sihat Permana',
      role: 'doctor',
    });
    
    // Create patient data for the patient user
    const patient = await storage.createPatient({
      user_id: 'patient-user-1',
      doctor_id: 'doctor-user-1',
      full_name: 'Sari Maharani',
      nik: '3201234567890123',
      birth_date: '1990-05-15',
      gender: 'female',
      address: 'Jl. Sehat No. 123, Jakarta Selatan',
      phone: '081234567890',
      emergency_contact: 'Budi Maharani (Suami)',
      emergency_phone: '081234567891',
    });
    
    // Create active regimen for patient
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
    console.log('Error adding mock data:', error.message);
  }
};

// Initialize mock users
addMockUsers();
