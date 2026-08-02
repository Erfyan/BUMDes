import { Router } from "express";
import multer from "multer";
import { uploadFile } from "@workspace/supabase/storage";

const router = Router();

// Simpan file di memori (RAM), bukan di disk lokal
// Buffer ini kemudian akan dikirim langsung ke Supabase Storage
const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload", upload.single("image"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "Tidak ada file yang diunggah" });
    return;
  }

  try {
    // Unggah file ke Supabase Storage dan dapatkan URL publiknya
    const publicUrl = await uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    res.json({ url: publicUrl });
  } catch (err: any) {
    console.error("[Upload] Gagal mengunggah ke Supabase:", err.message);
    res.status(500).json({
      error: "Gagal mengunggah file. Pastikan SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, dan bucket 'images' sudah dikonfigurasi.",
    });
  }
});

export default router;
