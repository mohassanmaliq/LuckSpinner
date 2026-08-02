import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import type { Request, Response } from "express";

const router = Router();

router.use(requireAuth as any);

// POST /uploads/logo — accepts base64 data URL, returns it as the URL
// For the first build, we store the data URL directly.
// A future improvement can migrate to object storage.
router.post("/logo", async (req: Request, res: Response) => {
  const { dataUrl, filename } = req.body;

  if (!dataUrl || typeof dataUrl !== "string") {
    res.status(400).json({ error: "dataUrl is required" });
    return;
  }

  if (!dataUrl.startsWith("data:image/")) {
    res.status(400).json({ error: "dataUrl must be an image data URL" });
    return;
  }

  // Size guard: 2MB max (base64 encoded = ~2.7MB raw)
  if (dataUrl.length > 2 * 1024 * 1024 * 1.4) {
    res.status(400).json({ error: "Image too large. Maximum size is 2MB." });
    return;
  }

  // Return the data URL directly as the logo URL
  res.json({ url: dataUrl });
});

export default router;
