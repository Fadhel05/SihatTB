import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { insertProfileSchema, insertPatientSchema, insertComplaintSchema, insertRegimenSchema, insertMedicationSchema, insertAppointmentSchema, insertLabResultSchema, insertEducationPostSchema } from "@shared/schema";
import * as jwt from 'jsonwebtoken';

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication middleware with Supabase JWT validation
  const requireAuth = async (req: any, res: any, next: any) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Authentication required" });
      }
      
      const token = authHeader.split(' ')[1];
      
      // For now, we'll decode the JWT without verification since we don't have the Supabase JWT secret
      // In production, verify with Supabase JWT secret
      const decoded = jwt.decode(token) as any;
      
      if (!decoded || !decoded.sub) {
        return res.status(401).json({ message: "Invalid token" });
      }
      
      // Try to get user profile from our database
      let profile = await storage.getProfile(decoded.sub);
      
      // If profile doesn't exist, create a mock one for development
      if (!profile) {
        const mockRole = decoded.sub.includes('doctor') ? 'doctor' : 'patient';
        profile = await storage.createProfile({
          id: decoded.sub,
          email: decoded.email || 'user@example.com',
          full_name: 'User Name',
          role: mockRole,
        });
        
        // If it's a patient, also create patient data
        if (mockRole === 'patient') {
          const patient = await storage.createPatient({
            user_id: decoded.sub,
            doctor_id: 'doctor-user-1', // Link to our mock doctor
            full_name: 'User Name',
            nik: '3201234567890000',
            birth_date: '1990-01-01',
            gender: 'male',
            address: 'Alamat User',
            phone: '081234567890',
            emergency_contact: 'Emergency Contact',
            emergency_phone: '081234567891',
          });
          
          // Create active regimen
          const regimen = await storage.createRegimen({
            patient_id: patient.id,
            name: 'TB Intensive Phase',
            phase: 'intensive',
            start_date: new Date(),
            end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
            is_active: true,
          });
          
          // Create medication
          await storage.createMedication({
            regimen_id: regimen.id,
            name: 'Rifampin + Isoniazid + Ethambutol + Pyrazinamide',
            dosage: '600mg + 300mg + 800mg + 1500mg',
            frequency: '1x daily',
            schedule: ['08:00'],
            instructions: 'Diminum setelah makan pagi',
          });
          
          // Patient data auto-created
        }
      }
      
      req.user = {
        id: decoded.sub,
        role: profile.role,
        email: profile.email
      };
      
      next();
    } catch (error) {
      console.error('Auth error:', error);
      return res.status(401).json({ message: "Authentication failed" });
    }
  };

  // Patient routes
  app.get("/api/patient/profile", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient profile not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/patient/medications", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      
      // Get active regimen first
      const activeRegimen = await storage.getActiveRegimenByPatientId(patient.id);
      if (!activeRegimen) {
        return res.json([]);
      }
      
      const medications = await storage.getMedicationsByRegimenId(activeRegimen.id);
      res.json(medications);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/patient/complaints", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      
      const complaints = await storage.getComplaintsByPatientId(patient.id);
      res.json(complaints);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/patient/complaints", requireAuth, async (req: any, res) => {
    try {
      const validation = insertComplaintSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }

      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      const complaint = await storage.createComplaint({
        ...validation.data,
        patient_id: patient.id,
      });

      res.status(201).json(complaint);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/patient/lab-results", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      
      const labResults = await storage.getLabResultsByPatientId(patient.id);
      res.json(labResults);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/patient/appointments", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      
      const appointments = await storage.getAppointmentsByPatientId(patient.id);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Doctor routes
  app.get("/api/doctor/patients", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const patients = await storage.getPatientsByDoctorId(req.user.id);
      
      // Add user information to patients
      const patientsWithUsers = await Promise.all(
        patients.map(async (patient) => {
          const profile = await storage.getProfile(patient.user_id);
          return { ...patient, profile };
        })
      );

      res.json(patientsWithUsers);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/doctor/stats", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const patients = await storage.getPatientsByDoctorId(req.user.id);
      const complaints = await storage.getComplaintsByDoctorId(req.user.id);
      const appointments = await storage.getAppointmentsByDoctorId(req.user.id);

      const stats = {
        totalPatients: patients.length,
        activePatients: patients.length, // All patients are considered active for now
        pendingComplaints: complaints.filter(c => c.status === 'new').length,
        upcomingAppointments: appointments.filter(a => 
          a.status === 'scheduled' && new Date(a.scheduled_at || '') > new Date()
        ).length,
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/doctor/invite-patient", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const inviteSchema = insertPatientSchema.extend({
        email: z.string().email(),
      });

      const validation = inviteSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }

      const { email, ...patientData } = validation.data;

      // Check if profile already exists
      let profile = await storage.getProfileByEmail(email);
      
      if (!profile) {
        // Create new user profile
        profile = await storage.createProfile({
          email,
          role: 'patient',
          full_name: patientData.full_name,
        });
      }

      // Create patient profile
      const patient = await storage.createPatient({
        ...patientData,
        user_id: profile.id,
        doctor_id: req.user.id,
      });

      // Create initial regimen
      const regimen = await storage.createRegimen({
        patient_id: patient.id,
        name: 'TB Intensive Phase',
        phase: 'intensive',
        start_date: new Date(),
        end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        is_active: true,
      });

      // Create initial medication (common TB treatment)
      await storage.createMedication({
        regimen_id: regimen.id,
        name: 'Rifampin + Isoniazid + Ethambutol + Pyrazinamide',
        dosage: '600mg + 300mg + 800mg + 1500mg',
        frequency: '1x daily',
        schedule: ['08:00'],
        instructions: 'Take with food in the morning',
      });

      res.status(201).json({ message: "Patient invitation sent successfully" });
    } catch (error) {
      console.error('Invite patient error:', error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/doctor/complaints", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const complaints = await storage.getComplaintsByDoctorId(req.user.id);
      res.json(complaints);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Education posts routes
  app.get("/api/education", async (req: any, res) => {
    try {
      const category = req.query.category;
      const posts = await storage.getEducationPosts(category);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/education/:id", async (req: any, res) => {
    try {
      const post = await storage.getEducationPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Education post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/education", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const validation = insertEducationPostSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }

      const post = await storage.createEducationPost({
        ...validation.data,
        author_id: req.user.id,
      });

      res.status(201).json(post);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Regimen routes
  app.get("/api/patient/regimen", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      
      const activeRegimen = await storage.getActiveRegimenByPatientId(patient.id);
      if (!activeRegimen) {
        return res.status(404).json({ message: "No active regimen found" });
      }
      
      const medications = await storage.getMedicationsByRegimenId(activeRegimen.id);
      res.json({ regimen: activeRegimen, medications });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/doctor/regimen", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const validation = insertRegimenSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }

      // Deactivate existing regimens for patient
      const existingRegimens = await storage.getRegimensByPatientId(validation.data.patient_id);
      for (const regimen of existingRegimens) {
        if (regimen.is_active) {
          await storage.updateRegimen(regimen.id, { is_active: false });
        }
      }

      const newRegimen = await storage.createRegimen(validation.data);
      res.status(201).json(newRegimen);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Doctor patient detail route
  app.get("/api/doctor/patients/:id", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      // Verify patient belongs to this doctor
      if (patient.doctor_id !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      const profile = await storage.getProfile(patient.user_id);
      res.json({ ...patient, profile });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Appointment routes
  app.post("/api/appointments", requireAuth, async (req: any, res) => {
    try {
      const validation = insertAppointmentSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }

      const appointment = await storage.createAppointment(validation.data);
      res.status(201).json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.patch("/api/appointments/:id", requireAuth, async (req: any, res) => {
    try {
      const appointment = await storage.updateAppointment(req.params.id, req.body);
      res.json(appointment);
    } catch (error) {
      if (error instanceof Error && error.message === 'Appointment not found') {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // Lab results routes
  app.post("/api/lab-results", requireAuth, async (req: any, res) => {
    try {
      const validation = insertLabResultSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }

      const labResult = await storage.createLabResult({
        ...validation.data,
        uploaded_by: req.user.id,
      });

      res.status(201).json(labResult);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Mock signed URL for file access (in production, integrate with Supabase Storage)
  app.get("/api/files/signed-url", requireAuth, async (req: any, res) => {
    try {
      const filePath = req.query.path;
      if (!filePath) {
        return res.status(400).json({ message: "File path required" });
      }
      
      // In production, generate actual signed URL from Supabase Storage
      const signedUrl = `https://mock-storage.supabase.co/storage/v1/object/public/medical_files/${filePath}`;
      
      res.json({ signedUrl, expiresIn: 3600 });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Questionnaire routes
  app.post("/api/questionnaire", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      const questionnaire = await storage.createQuestionnaire({
        patient_id: patient.id,
        step: req.body.step,
        answers: req.body.answers,
        is_flagged: req.body.is_flagged || false,
      });

      res.status(201).json(questionnaire);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/patient/questionnaires", requireAuth, async (req: any, res) => {
    try {
      const patient = await storage.getPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      const questionnaires = await storage.getQuestionnairesByPatientId(patient.id);
      res.json(questionnaires);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/doctor/questionnaires", requireAuth, async (req: any, res) => {
    try {
      if (req.user.role !== 'doctor') {
        return res.status(403).json({ message: "Access denied" });
      }

      const questionnaires = await storage.getQuestionnairesByDoctorId(req.user.id);
      res.json(questionnaires);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
