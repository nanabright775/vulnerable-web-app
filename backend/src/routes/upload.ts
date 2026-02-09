import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticate } from "../middleware/auth";

const router = Router();

// VULN: No file type validation, no size limits, predictable filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // VULN: Uses original filename (can overwrite existing files)
    // VULN: No sanitization of filename (path traversal)
    cb(null, file.originalname);
  },
});

// VULN: No file filter - accepts any file type (exe, php, js, etc.)
const upload = multer({
  storage,
  // VULN: No file size limit
});

// POST /api/upload - Upload file
// VULN: Insecure file upload - any file type, no validation
router.post("/", authenticate, upload.single("file"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("File uploaded:", req.file); // VULN: Logs file details

    res.json({
      message: "File uploaded successfully",
      filename: req.file.originalname,
      path: `/uploads/${req.file.originalname}`,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET /api/upload/list - List all uploaded files
// VULN: Directory listing - exposes all uploaded files
router.get("/list", async (req: Request, res: Response) => {
  try {
    const uploadDir = path.join(__dirname, "../../uploads");
    if (!fs.existsSync(uploadDir)) {
      return res.json({ files: [] });
    }

    const files = fs.readdirSync(uploadDir).map((filename) => {
      const stats = fs.statSync(path.join(uploadDir, filename));
      return {
        filename,
        size: stats.size,
        created: stats.birthtime,
        path: `/uploads/${filename}`,
      };
    });

    res.json({ files });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/upload/read - Read file contents
// VULN: Path traversal - can read any file on the system
router.get("/read", async (req: Request, res: Response) => {
  try {
    const filename = req.query.filename as string;
    if (!filename) {
      return res.status(400).json({ error: "Filename required" });
    }

    // VULN: No path sanitization - path traversal possible
    const filePath = path.join(__dirname, "../../uploads", filename);

    console.log("Reading file:", filePath); // VULN: Logs file path

    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      res.json({ filename, content });
    } else {
      res.status(404).json({ error: "File not found", path: filePath }); // VULN: Path disclosed
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

export default router;
