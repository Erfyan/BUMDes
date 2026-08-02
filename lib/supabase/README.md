# Supabase Library

Library bersama untuk integrasi Supabase di seluruh workspace proyek BUMDes Coppo Awi.

## Struktur Folder

```
lib/supabase/
├── src/
│   ├── index.ts     ← Client Supabase (admin + public)
│   └── storage.ts   ← Helper untuk unggah & hapus file
├── package.json
└── README.md
```

## Cara Menggunakan

### 1. Konfigurasi `.env`

Tambahkan variabel berikut ke file `.env` di root project:

```env
# Supabase
SUPABASE_URL="https://<project-id>.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="<service-role-key-anda>"  # Untuk backend (server)
SUPABASE_ANON_KEY="<anon-key-anda>"                  # Untuk frontend (opsional)
```

Kunci ini dapat ditemukan di:
**Supabase Dashboard → Project Settings → API**

### 2. Buat Bucket di Supabase Storage

1. Buka **Supabase Dashboard** → **Storage**
2. Klik **"New Bucket"**
3. Nama bucket: `images`
4. Centang **"Public bucket"** agar file dapat diakses publik
5. Klik **Create**

### 3. Penggunaan di Backend (`api-server`)

```typescript
import { uploadFile } from "@workspace/supabase/storage";

// Menggunakan multer memoryStorage()
const imageUrl = await uploadFile(
  req.file.buffer,
  req.file.originalname,
  req.file.mimetype
);
// imageUrl => "https://xxx.supabase.co/storage/v1/object/public/images/..."
```

### 4. Penggunaan di Frontend (`bumdes-coppo-awi`)

```typescript
import { supabase } from "@workspace/supabase";

// Contoh: Mengambil daftar file dari bucket
const { data } = await supabase.storage.from("images").list();
```

## Catatan Keamanan

- **`SUPABASE_SERVICE_ROLE_KEY`** → Hanya untuk backend/server. Kunci ini memiliki akses penuh dan melewati RLS. **JANGAN pernah ekspos ke frontend!**
- **`SUPABASE_ANON_KEY`** → Aman untuk frontend. Mengikuti aturan Row Level Security (RLS).
