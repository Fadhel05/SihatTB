import { Router } from "express";

const router = Router();

// Development endpoint for testing payload
router.post("/echo", (req, res) => {
  res.json({
    headers: req.headers,
    body: req.body,
    method: req.method,
    url: req.url,
    timestamp: new Date().toISOString()
  });
});

export default router;