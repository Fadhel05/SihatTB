import { 
  type User, 
  type InsertUser,
  type Patient,
  type InsertPatient,
  type Medication,
  type InsertMedication,
  type Complaint,
  type InsertComplaint,
  type LabResult,
  type InsertLabResult,
  type Appointment,
  type InsertAppointment,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Patient operations
  getPatient(id: string): Promise<Patient | undefined>;
  getPatientByUserId(userId: string): Promise<Patient | undefined>;
  getPatientsByDoctorId(doctorId: string): Promise<Patient[]>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<Patient>): Promise<Patient>;
  
  // Medication operations
  getMedicationsByPatientId(patientId: string): Promise<Medication[]>;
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private patients: Map<string, Patient>;
  private medications: Map<string, Medication>;
  private complaints: Map<string, Complaint>;
  private labResults: Map<string, LabResult>;
  private appointments: Map<string, Appointment>;

  constructor() {
    this.users = new Map();
    this.patients = new Map();
    this.medications = new Map();
    this.complaints = new Map();
    this.labResults = new Map();
    this.appointments = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Patient operations
  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatientByUserId(userId: string): Promise<Patient | undefined> {
    return Array.from(this.patients.values()).find(
      (patient) => patient.userId === userId,
    );
  }

  async getPatientsByDoctorId(doctorId: string): Promise<Patient[]> {
    return Array.from(this.patients.values()).filter(
      (patient) => patient.doctorId === doctorId,
    );
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = {
      ...insertPatient,
      id,
      createdAt: new Date(),
      treatmentStartDate: new Date(),
      phase: 'intensive',
      medicationReminder: true,
    };
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: string, patientUpdate: Partial<Patient>): Promise<Patient> {
    const existing = this.patients.get(id);
    if (!existing) {
      throw new Error('Patient not found');
    }
    const updated = { ...existing, ...patientUpdate };
    this.patients.set(id, updated);
    return updated;
  }

  // Medication operations
  async getMedicationsByPatientId(patientId: string): Promise<Medication[]> {
    return Array.from(this.medications.values()).filter(
      (medication) => medication.patientId === patientId,
    );
  }

  async createMedication(insertMedication: InsertMedication): Promise<Medication> {
    const id = randomUUID();
    const medication: Medication = {
      ...insertMedication,
      id,
      createdAt: new Date(),
    };
    this.medications.set(id, medication);
    return medication;
  }

  // Complaint operations
  async getComplaintsByPatientId(patientId: string): Promise<Complaint[]> {
    return Array.from(this.complaints.values())
      .filter((complaint) => complaint.patientId === patientId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getComplaintsByDoctorId(doctorId: string): Promise<Complaint[]> {
    const patients = await this.getPatientsByDoctorId(doctorId);
    const patientIds = patients.map(p => p.id);
    
    return Array.from(this.complaints.values())
      .filter((complaint) => patientIds.includes(complaint.patientId))
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createComplaint(insertComplaint: InsertComplaint): Promise<Complaint> {
    const id = randomUUID();
    const complaint: Complaint = {
      ...insertComplaint,
      id,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.complaints.set(id, complaint);
    return complaint;
  }

  async updateComplaint(id: string, complaintUpdate: Partial<Complaint>): Promise<Complaint> {
    const existing = this.complaints.get(id);
    if (!existing) {
      throw new Error('Complaint not found');
    }
    const updated = { ...existing, ...complaintUpdate, updatedAt: new Date() };
    this.complaints.set(id, updated);
    return updated;
  }

  // Lab Result operations
  async getLabResultsByPatientId(patientId: string): Promise<LabResult[]> {
    return Array.from(this.labResults.values())
      .filter((result) => result.patientId === patientId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createLabResult(insertLabResult: InsertLabResult): Promise<LabResult> {
    const id = randomUUID();
    const labResult: LabResult = {
      ...insertLabResult,
      id,
      createdAt: new Date(),
    };
    this.labResults.set(id, labResult);
    return labResult;
  }

  // Appointment operations
  async getAppointmentsByPatientId(patientId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values())
      .filter((appointment) => appointment.patientId === patientId)
      .sort((a, b) => (b.scheduledAt?.getTime() || 0) - (a.scheduledAt?.getTime() || 0));
  }

  async getAppointmentsByDoctorId(doctorId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values())
      .filter((appointment) => appointment.doctorId === doctorId)
      .sort((a, b) => (a.scheduledAt?.getTime() || 0) - (b.scheduledAt?.getTime() || 0));
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = randomUUID();
    const appointment: Appointment = {
      ...insertAppointment,
      id,
      status: 'scheduled',
      createdAt: new Date(),
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async updateAppointment(id: string, appointmentUpdate: Partial<Appointment>): Promise<Appointment> {
    const existing = this.appointments.get(id);
    if (!existing) {
      throw new Error('Appointment not found');
    }
    const updated = { ...existing, ...appointmentUpdate };
    this.appointments.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
