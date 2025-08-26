import { drizzle } from 'drizzle-orm/postgres-js';
import { eq, and } from 'drizzle-orm';
import postgres from 'postgres';
import {
  profiles,
  doctors,
  patients,
  regimens,
  medications,
  complaints,
  lab_results,
  appointments,
  education_posts,
  questionnaire_responses,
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
import type { IStorage } from './storage';

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
const db = drizzle(client);

export class SupabaseStorage implements IStorage {
  // Profile operations
  async getProfile(id: string): Promise<Profile | undefined> {
    const result = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
    return result[0];
  }

  async getProfileByEmail(email: string): Promise<Profile | undefined> {
    const result = await db.select().from(profiles).where(eq(profiles.email, email)).limit(1);
    return result[0];
  }

  async createProfile(profile: InsertProfile & { id?: string }): Promise<Profile> {
    const profileWithId = profile.id 
      ? { ...profile, id: profile.id }
      : profile;
    
    const result = await db.insert(profiles).values(profileWithId).returning();
    return result[0];
  }

  async updateProfile(id: string, profile: Partial<Profile>): Promise<Profile> {
    const result = await db.update(profiles)
      .set({ ...profile, updated_at: new Date() })
      .where(eq(profiles.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error('Profile not found');
    }
    return result[0];
  }

  // Doctor operations
  async getDoctor(userId: string): Promise<Doctor | undefined> {
    const result = await db.select().from(doctors).where(eq(doctors.user_id, userId)).limit(1);
    return result[0];
  }

  async createDoctor(doctor: InsertDoctor): Promise<Doctor> {
    const result = await db.insert(doctors).values(doctor).returning();
    return result[0];
  }

  // Patient operations
  async getPatient(id: string): Promise<Patient | undefined> {
    const result = await db.select().from(patients).where(eq(patients.id, id)).limit(1);
    return result[0];
  }

  async getPatientByUserId(userId: string): Promise<Patient | undefined> {
    const result = await db.select().from(patients).where(eq(patients.user_id, userId)).limit(1);
    return result[0];
  }

  async getPatientsByDoctorId(doctorId: string): Promise<Patient[]> {
    return await db.select().from(patients).where(eq(patients.doctor_id, doctorId));
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const result = await db.insert(patients).values(patient).returning();
    return result[0];
  }

  async updatePatient(id: string, patient: Partial<Patient>): Promise<Patient> {
    const result = await db.update(patients)
      .set({ ...patient, updated_at: new Date() })
      .where(eq(patients.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error('Patient not found');
    }
    return result[0];
  }

  // Regimen operations
  async getActiveRegimenByPatientId(patientId: string): Promise<Regimen | undefined> {
    const result = await db.select().from(regimens)
      .where(and(eq(regimens.patient_id, patientId), eq(regimens.is_active, true)))
      .limit(1);
    return result[0];
  }

  async getRegimensByPatientId(patientId: string): Promise<Regimen[]> {
    return await db.select().from(regimens).where(eq(regimens.patient_id, patientId));
  }

  async createRegimen(regimen: InsertRegimen): Promise<Regimen> {
    const result = await db.insert(regimens).values(regimen).returning();
    return result[0];
  }

  async updateRegimen(id: string, regimen: Partial<Regimen>): Promise<Regimen> {
    const result = await db.update(regimens)
      .set(regimen)
      .where(eq(regimens.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error('Regimen not found');
    }
    return result[0];
  }

  // Medication operations
  async getMedicationsByRegimenId(regimenId: string): Promise<Medication[]> {
    return await db.select().from(medications).where(eq(medications.regimen_id, regimenId));
  }

  async createMedication(medication: InsertMedication): Promise<Medication> {
    const result = await db.insert(medications).values(medication).returning();
    return result[0];
  }

  // Complaint operations
  async getComplaintsByPatientId(patientId: string): Promise<Complaint[]> {
    return await db.select().from(complaints).where(eq(complaints.patient_id, patientId));
  }

  async getComplaintsByDoctorId(doctorId: string): Promise<Complaint[]> {
    // Get all patients for this doctor, then get their complaints
    const doctorPatients = await db.select().from(patients).where(eq(patients.doctor_id, doctorId));
    const patientIds = doctorPatients.map(p => p.id);
    
    if (patientIds.length === 0) return [];
    
    return await db.select().from(complaints).where(
      patientIds.length === 1 
        ? eq(complaints.patient_id, patientIds[0])
        : complaints.patient_id
    );
  }

  async createComplaint(complaint: InsertComplaint): Promise<Complaint> {
    const result = await db.insert(complaints).values(complaint).returning();
    return result[0];
  }

  async updateComplaint(id: string, complaint: Partial<Complaint>): Promise<Complaint> {
    const result = await db.update(complaints)
      .set({ ...complaint, updated_at: new Date() })
      .where(eq(complaints.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error('Complaint not found');
    }
    return result[0];
  }

  // Lab Result operations
  async getLabResultsByPatientId(patientId: string): Promise<LabResult[]> {
    return await db.select().from(lab_results).where(eq(lab_results.patient_id, patientId));
  }

  async createLabResult(labResult: InsertLabResult): Promise<LabResult> {
    const result = await db.insert(lab_results).values(labResult).returning();
    return result[0];
  }

  // Appointment operations
  async getAppointmentsByPatientId(patientId: string): Promise<Appointment[]> {
    return await db.select().from(appointments).where(eq(appointments.patient_id, patientId));
  }

  async getAppointmentsByDoctorId(doctorId: string): Promise<Appointment[]> {
    return await db.select().from(appointments).where(eq(appointments.doctor_id, doctorId));
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const result = await db.insert(appointments).values(appointment).returning();
    return result[0];
  }

  async updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment> {
    const result = await db.update(appointments)
      .set({ ...appointment, updated_at: new Date() })
      .where(eq(appointments.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error('Appointment not found');
    }
    return result[0];
  }

  // Education Post operations
  async getEducationPosts(category?: string): Promise<EducationPost[]> {
    if (category) {
      return await db.select().from(education_posts).where(eq(education_posts.category, category as any));
    }
    return await db.select().from(education_posts);
  }

  async getEducationPost(id: string): Promise<EducationPost | undefined> {
    const result = await db.select().from(education_posts).where(eq(education_posts.id, id)).limit(1);
    return result[0];
  }

  async createEducationPost(post: InsertEducationPost): Promise<EducationPost> {
    const result = await db.insert(education_posts).values(post).returning();
    return result[0];
  }

  async updateEducationPost(id: string, post: Partial<EducationPost>): Promise<EducationPost> {
    const result = await db.update(education_posts)
      .set({ ...post, updated_at: new Date() })
      .where(eq(education_posts.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error('Education post not found');
    }
    return result[0];
  }

  // Questionnaire operations
  async createQuestionnaire(questionnaire: InsertQuestionnaireResponse): Promise<QuestionnaireResponse> {
    const result = await db.insert(questionnaire_responses).values(questionnaire).returning();
    return result[0];
  }

  async getQuestionnairesByPatientId(patientId: string): Promise<QuestionnaireResponse[]> {
    return await db.select().from(questionnaire_responses).where(eq(questionnaire_responses.patient_id, patientId));
  }

  async getQuestionnairesByDoctorId(doctorId: string): Promise<QuestionnaireResponse[]> {
    // Get all patients for this doctor, then get their questionnaires
    const doctorPatients = await db.select().from(patients).where(eq(patients.doctor_id, doctorId));
    const patientIds = doctorPatients.map(p => p.id);
    
    if (patientIds.length === 0) return [];
    
    return await db.select().from(questionnaire_responses).where(
      patientIds.length === 1 
        ? eq(questionnaire_responses.patient_id, patientIds[0])
        : questionnaire_responses.patient_id
    );
  }
}

export const supabaseStorage = new SupabaseStorage();