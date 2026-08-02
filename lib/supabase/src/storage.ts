import { supabaseAdmin } from "./index";

/**
 * Nama bucket default di Supabase Storage.
 * Pastikan bucket ini sudah dibuat di Supabase Dashboard
 * dan diatur sebagai PUBLIC agar URL-nya bisa diakses publik.
 */
export const DEFAULT_BUCKET = "images";

/**
 * Mengunggah file (Buffer/Uint8Array) ke Supabase Storage.
 *
 * @param fileBuffer - Data file dalam bentuk Buffer
 * @param fileName - Nama file yang akan disimpan (sudah termasuk ekstensi)
 * @param mimeType - Tipe MIME file (contoh: "image/jpeg", "image/png")
 * @param bucket - Nama bucket tujuan (default: "images")
 * @returns URL publik dari file yang berhasil diunggah
 *
 * @example
 * const url = await uploadFile(req.file.buffer, "produk-beras.jpg", "image/jpeg");
 * // => "https://xxx.supabase.co/storage/v1/object/public/images/produk-beras.jpg"
 */
export async function uploadFile(
  fileBuffer: Buffer | Uint8Array,
  fileName: string,
  mimeType: string,
  bucket: string = DEFAULT_BUCKET
): Promise<string> {
  // Buat nama file unik agar tidak tertimpa file yang sama
  const uniqueFileName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${fileName}`;

  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(uniqueFileName, fileBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah file ke Supabase: ${error.message}`);
  }

  // Dapatkan URL publik dari file yang baru diunggah
  const { data } = supabaseAdmin.storage
    .from(bucket)
    .getPublicUrl(uniqueFileName);

  return data.publicUrl;
}

/**
 * Menghapus file dari Supabase Storage berdasarkan URL publiknya.
 *
 * @param publicUrl - URL publik file yang ingin dihapus
 * @param bucket - Nama bucket (default: "images")
 */
export async function deleteFile(
  publicUrl: string,
  bucket: string = DEFAULT_BUCKET
): Promise<void> {
  // Ekstrak nama file dari URL publik
  const urlParts = publicUrl.split(`/storage/v1/object/public/${bucket}/`);
  if (urlParts.length < 2) {
    console.warn("[Supabase Storage] Tidak dapat mengekstrak nama file dari URL:", publicUrl);
    return;
  }

  const fileName = urlParts[1];
  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .remove([fileName]);

  if (error) {
    console.error(`Gagal menghapus file dari Supabase: ${error.message}`);
  }
}
