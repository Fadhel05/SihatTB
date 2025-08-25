import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { insertUserSchema, insertPatientSchema, insertComplaintSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication middleware (simplified - in production use proper auth)
  const requireAuth = (req: any, res: any, next: any) => {
    // This is a simplified auth middleware
    // In production, implement proper JWT/session validation
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    // Mock authentication - replace with real implementation
    req.user = { id: "mock-user-id", role: "patient" };
    next();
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
      
      const medications = await storage.getMedicationsByPatientId(patient.id);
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
        patientId: patient.id,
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
          const user = await storage.getUser(patient.userId);
          return { ...patient, user };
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
        activePatients: patients.filter(p => p.phase === 'intensive' || p.phase === 'continuation').length,
        pendingComplaints: complaints.filter(c => c.status === 'pending').length,
        upcomingAppointments: appointments.filter(a => 
          a.status === 'scheduled' && new Date(a.scheduledAt || '') > new Date()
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

      // Check if user already exists
      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create new user account
        user = await storage.createUser({
          email,
          password: 'temporary-password', // In production, send invitation email
          role: 'patient',
        });
      }

      // Create patient profile
      const patient = await storage.createPatient({
        ...patientData,
        userId: user.id,
        doctorId: req.user.id,
      });

      // Create initial medication (common TB treatment)
      await storage.createMedication({
        patientId: patient.id,
        name: 'Rifampin + Isoniazid',
        dosage: '600mg + 300mg',
        schedule: ['08:00', '20:00'],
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

  const httpServer = createServer(app);
  return httpServer;
}
