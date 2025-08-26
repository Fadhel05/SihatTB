import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, uuid, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Profiles table (from Supabase auth.users)
export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // matches auth.users.id
  email: text("email").notNull().unique(),
  full_name: text("full_name"),
  role: text("role").notNull().$type<"patient" | "doctor">(),
  avatar_url: text("avatar_url"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

// Doctors table for additional doctor info
export const doctors = pgTable("doctors", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: uuid("user_id").references(() => profiles.id).notNull().unique(),
  license_number: text("license_number").notNull().unique(),
  specialization: text("specialization"),
  hospital: text("hospital"),
  created_at: timestamp("created_at").defaultNow(),
});

export const patients = pgTable("patients", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: uuid("user_id").references(() => profiles.id).notNull().unique(),
  doctor_id: uuid("doctor_id").references(() => profiles.id),
  full_name: text("full_name").notNull(),
  nik: text("nik").notNull().unique(),
  birth_date: text("birth_date").notNull(),
  gender: text("gender").$type<"male" | "female">(),
  address: text("address"),
  phone: text("phone"),
  emergency_contact: text("emergency_contact"),
  emergency_phone: text("emergency_phone"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

// Regimens table for treatment phases
export const regimens = pgTable("regimens", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patient_id: uuid("patient_id").references(() => patients.id).notNull(),
  name: text("name").notNull(),
  phase: text("phase").$type<"intensive" | "continuation">().notNull(),
  start_date: timestamp("start_date").notNull(),
  end_date: timestamp("end_date").notNull(),
  is_active: boolean("is_active").default(true),
  created_at: timestamp("created_at").defaultNow(),
});

export const medications = pgTable("medications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  regimen_id: uuid("regimen_id").references(() => regimens.id).notNull(),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(), // "2x daily", "3x daily"
  schedule: jsonb("schedule").$type<string[]>().notNull(), // ["08:00", "20:00"]
  instructions: text("instructions"),
  created_at: timestamp("created_at").defaultNow(),
});

// Adherence logs for medication tracking
export const adherence_logs = pgTable("adherence_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patient_id: uuid("patient_id").references(() => patients.id).notNull(),
  medication_id: uuid("medication_id").references(() => medications.id).notNull(),
  scheduled_time: text("scheduled_time").notNull(), // "08:00"
  scheduled_date: text("scheduled_date").notNull(), // "2025-01-27"
  taken_at: timestamp("taken_at"),
  status: text("status").$type<"taken" | "missed" | "late">().default("missed"),
  notes: text("notes"),
  created_at: timestamp("created_at").defaultNow(),
});

// Reminders table for medication alerts
export const reminders = pgTable("reminders", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patient_id: uuid("patient_id").references(() => patients.id).notNull(),
  title: text("title").notNull(),
  time: text("time").notNull(), // "08:00"
  regimen_reference: text("regimen_reference"),
  is_active: boolean("is_active").default(true),
  created_at: timestamp("created_at").defaultNow(),
});

// Questionnaire responses with step tracking
export const questionnaire_responses = pgTable("questionnaire_responses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patient_id: uuid("patient_id").references(() => patients.id).notNull(),
  step: text("step").notNull(), // "symptoms", "history", "social", "adherence", "mental"
  answers: jsonb("answers").notNull(),
  is_flagged: boolean("is_flagged").default(false), // if severe symptoms or low adherence
  completed_at: timestamp("completed_at").defaultNow(),
});

export const complaints = pgTable("complaints", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patient_id: uuid("patient_id").references(() => patients.id).notNull(),
  text: text("text").notNull(),
  status: text("status").$type<"new" | "reviewed" | "resolved">().default("new"),
  doctor_response: text("doctor_response"),
  reviewed_by: uuid("reviewed_by").references(() => profiles.id),
  reviewed_at: timestamp("reviewed_at"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const lab_results = pgTable("lab_results", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patient_id: uuid("patient_id").references(() => patients.id).notNull(),
  test_name: text("test_name").notNull(),
  result_text: text("result_text"),
  file_path: text("file_path"), // path in Supabase Storage
  status: text("status").$type<"pending" | "completed" | "reviewed">().default("pending"),
  taken_at: timestamp("taken_at").notNull(),
  uploaded_by: uuid("uploaded_by").references(() => profiles.id).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patient_id: uuid("patient_id").references(() => patients.id).notNull(),
  doctor_id: uuid("doctor_id").references(() => profiles.id).notNull(),
  scheduled_at: timestamp("scheduled_at").notNull(),
  location: text("location").notNull(),
  purpose: text("purpose").notNull(),
  status: text("status").$type<"scheduled" | "done" | "cancelled" | "missed">().default("scheduled"),
  notes: text("notes"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

// Education posts for content management
export const education_posts = pgTable("education_posts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  body: text("body").notNull(),
  category: text("category").$type<"promotif" | "preventif" | "kuratif" | "rehabilitatif" | "community">().notNull(),
  cover_url: text("cover_url"),
  author_id: uuid("author_id").references(() => profiles.id),
  is_published: boolean("is_published").default(true),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

// Comments for community posts (declare without self-reference first)
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  post_id: uuid("post_id").references(() => education_posts.id).notNull(),
  user_id: uuid("user_id").references(() => profiles.id).notNull(),
  content: text("content").notNull(),
  parent_id: uuid("parent_id"), // self-reference will be added later
  likes_count: integer("likes_count").default(0),
  created_at: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertDoctorSchema = createInsertSchema(doctors).omit({
  id: true,
  created_at: true,
});

export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertRegimenSchema = createInsertSchema(regimens).omit({
  id: true,
  created_at: true,
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  created_at: true,
});

export const insertAdherenceLogSchema = createInsertSchema(adherence_logs).omit({
  id: true,
  created_at: true,
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  id: true,
  created_at: true,
});

export const insertQuestionnaireResponseSchema = createInsertSchema(questionnaire_responses).omit({
  id: true,
  completed_at: true,
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertLabResultSchema = createInsertSchema(lab_results).omit({
  id: true,
  created_at: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertEducationPostSchema = createInsertSchema(education_posts).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  created_at: true,
});

// Types
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Doctor = typeof doctors.$inferSelect;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Patient = typeof patients.$inferSelect;
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Regimen = typeof regimens.$inferSelect;
export type InsertRegimen = z.infer<typeof insertRegimenSchema>;
export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type AdherenceLog = typeof adherence_logs.$inferSelect;
export type InsertAdherenceLog = z.infer<typeof insertAdherenceLogSchema>;
export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type QuestionnaireResponse = typeof questionnaire_responses.$inferSelect;
export type InsertQuestionnaireResponse = z.infer<typeof insertQuestionnaireResponseSchema>;
export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type LabResult = typeof lab_results.$inferSelect;
export type InsertLabResult = z.infer<typeof insertLabResultSchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type EducationPost = typeof education_posts.$inferSelect;
export type InsertEducationPost = z.infer<typeof insertEducationPostSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
