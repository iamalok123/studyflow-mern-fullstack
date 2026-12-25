import express from "express";
import { body, ValidationChain } from "express-validator";
import { getDashboard, createStudySession } from "../controllers/progressController.js";
import protect from "../middlewares/auth.js";
import { validateRequest } from "../middlewares/validateRequest.js";

const router = express.Router();

router.use(protect);

export const sessionValidation: ValidationChain[] = [
  body("durationMinutes")
    .isInt({ min: 1, max: 180 })
    .withMessage("Session length must be between 1 and 180 minutes")
    .toInt(),
];

router.get("/dashboard", getDashboard);
router.post("/sessions", sessionValidation, validateRequest, createStudySession);

export default router;
