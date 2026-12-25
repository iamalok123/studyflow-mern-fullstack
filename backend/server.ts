import dotenv from "dotenv";
dotenv.config({ quiet: true });
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import errorHandler from "./middlewares/errorHandler.js";
import securityHeaders from "./middlewares/securityHeaders.js";
import { createRateLimiter } from "./middlewares/rateLimiter.js";
import { validateEnv } from "./utils/env.js";
import connectDB, { getDbStatus, getDbDetailedStatus } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import flashcardRoutes from "./routes/flashcardRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";

// Initialize express app
validateEnv();
const app = express();

// Trust the first-hop reverse proxy (e.g., Vercel Edge Proxy)
// Ensures correct req.ip resolution for rate limiting and prevents IP spoofing
app.set("trust proxy", 1);

app.use(securityHeaders);

// Middleware to handle CORS
const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5174",
  "https://studyflow-ai-alpha.vercel.app",
];
const configuredOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",")
      .map((url) => url.trim().replace(/\/+$/, ""))
      .filter(Boolean)
  : [];
export const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...configuredOrigins]));

// Specific regex strictly matching official StudyFlow preview and production deployments on Vercel
export const STUDYFLOW_VERCEL_REGEX = /^https:\/\/(studyflow(-[a-z0-9_-]+)?)\.vercel\.app$/i;

export const isOriginAllowed = (origin: string | undefined): boolean => {
  // Allow requests with no origin (e.g. mobile apps, curl, Postman, server-to-server)
  if (!origin) return true;
  const cleanOrigin = origin.trim().replace(/\/+$/, "");
  // Exact match against explicitly allowed origins
  if (allowedOrigins.includes(cleanOrigin)) return true;
  // Scoped regex match for legitimate StudyFlow Vercel preview environments
  return STUDYFLOW_VERCEL_REGEX.test(cleanOrigin);
};

app.use(
  cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Cache-Control"],
    credentials: true,
    // Browsers cache the preflight instead of repeating it before every request
    maxAge: 86400,
  })
);

// Immediately handle OPTIONS preflight requests before any auth or DB middlewares
app.use((req: Request, res: Response, next: NextFunction): void => {
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: "4mb" }));
app.use(express.urlencoded({ extended: true, limit: "4mb" }));

const generalRateLimit = createRateLimiter({
  keyPrefix: "general",
  windowMs: 60 * 1000,
  max: 180,
});

const authRateLimit = createRateLimiter({
  keyPrefix: "auth",
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many authentication attempts. Please try again later.",
});

const uploadRateLimit = createRateLimiter({
  keyPrefix: "upload",
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many upload attempts. Please try again later.",
});

const aiRateLimit = createRateLimiter({
  keyPrefix: "ai",
  windowMs: 60 * 1000,
  max: 20,
  message: "Too many AI requests. Please slow down and try again.",
});

app.use(generalRateLimit);

const ensureDbConnected = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    await connectDB();
    return next();
  } catch (error) {
    return res.status(503).json({
      success: false,
      error: "Database connection unavailable. Please try again shortly.",
      statusCode: 503,
    });
  }
};

// Health check
app.get("/", async (_req: Request, res: Response) => {
  try {
    await connectDB();
  } catch {
    // Non-fatal: status reported via getDbStatus()
  }

  res.json({
    success: true,
    message: "StudyFlow API is running",
    database: getDbStatus(),
  });
});

// Comprehensive API Health & Readiness endpoint (unblocked by DB status)
app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await connectDB();
  } catch {
    // Non-fatal: detailed error captured in getDbDetailedStatus()
  }

  const dbInfo = getDbDetailedStatus();
  const isHealthy = dbInfo.status === "connected";
  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? "healthy" : "degraded",
    message: isHealthy
      ? "StudyFlow API and database are operational"
      : "Database connection unavailable. Please check MONGODB_URI and cluster status.",
    database: dbInfo,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/api", ensureDbConnected);
app.use("/api/auth", authRateLimit, authRoutes);
app.use("/api/documents/upload-signature", uploadRateLimit);
app.use("/api/documents/upload", uploadRateLimit);
app.use("/api/documents", documentRoutes);
app.use("/api/flashcards", flashcardRoutes);
app.use("/api/ai", aiRateLimit, aiRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/workspaces", workspaceRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
    statusCode: 404,
  });
});

app.use(errorHandler);

// Start server locally (Vercel handles routing automatically via export)
if (process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`StudyFlow API running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });

  connectDB().catch(() => {
    // connectDB logs one concise, actionable database status line.
  });
}

// Export for Vercel Serverless Functions
export default app;

process.on("unhandledRejection", (err: any) => {
  console.error("Unhandled Rejection:", err?.message || err);
});
