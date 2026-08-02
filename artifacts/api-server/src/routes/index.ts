import { Router } from "express";
import healthRouter from "./health";
import drawsRouter from "./draws";
import dashboardRouter from "./dashboard";
import uploadsRouter from "./uploads";

const router = Router();

router.use("/", healthRouter);
router.use("/draws", drawsRouter);
router.use("/dashboard", dashboardRouter);
router.use("/uploads", uploadsRouter);

export default router;
