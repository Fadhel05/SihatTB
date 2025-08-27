import { Router } from "express";
import { ComplaintCreateSchema } from "../validation/complaints";
import { logger } from "../lib/logger";

const router = Router();

// Helper function to get user ID from request
function getUserId(req: any): string | null {
  return req.user?.id || null;
}

// GET /api/complaints - Get user's complaints
router.get("/", async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const complaints = await req.storage.getComplaintsByUserId(userId);
    res.json(complaints);
  } catch (error) {
    logger.error({ error, path: "/api/complaints GET" }, "Failed to fetch complaints");
    res.status(500).json({ message: "Gagal mengambil daftar keluhan" });
  }
});

// POST /api/complaints - Create new complaint
router.post("/", async (req: any, res) => {
  try {
    // 1) Content-Type validation
    if ((req.headers["content-type"] || "").indexOf("application/json") === -1) {
      return res.status(400).json({ message: "Content-Type must be application/json" });
    }

    // 2) Input validation
    const parsed = ComplaintCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      logger.warn({ 
        path: "/api/complaints POST", 
        zod: parsed.error.flatten(),
        body: req.body 
      }, "Invalid request data");
      
      return res.status(400).json({ 
        message: "Data keluhan tidak valid", 
        details: parsed.error.flatten().fieldErrors 
      });
    }

    // 3) User authentication
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // 4) Create complaint
    const complaint = await req.storage.createComplaintForUser({
      patient_user_id: userId,
      title: parsed.data.title.trim(),
      description: parsed.data.description.trim(),
      status: "pending" as const,
    });

    logger.info({ 
      complaintId: complaint.id, 
      userId,
      title: parsed.data.title 
    }, "Complaint created successfully");

    return res.status(201).json({ 
      message: "Keluhan tersimpan", 
      complaint 
    });

  } catch (error) {
    logger.error({ 
      error: error instanceof Error ? error.message : error, 
      body: req.body, 
      userId: getUserId(req) 
    }, "Unhandled error in POST /api/complaints");
    
    return res.status(500).json({ message: "Kesalahan server" });
  }
});

export default router;