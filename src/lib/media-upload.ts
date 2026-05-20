import type { MediaItem } from "@/lib/types";
import { scrubImageFile } from "@/lib/media";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { supabaseUploadMedia } from "@/lib/supabase/api";

export async function uploadFilesForPost(
  files: File[],
  userId?: string
): Promise<{ media: string[]; mediaUrls: MediaItem[] }> {
  const media: string[] = [];
  const mediaUrls: MediaItem[] = [];

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  for (const raw of files) {
    const isImg = raw.type.startsWith("image/") || /\.(jpg|jpeg|png|gif|webp)$/i.test(raw.name);
    const file = isImg ? await scrubImageFile(raw) : raw;
    const type = (file.type || "file").split("/")[0];
    const labelType = type === "application" ? "doc" : type;

    if (isSupabaseConfigured() && userId) {
      const uploaded = await supabaseUploadMedia(userId, file);
      if (uploaded) {
        mediaUrls.push(uploaded);
        media.push(`${uploaded.type.toUpperCase()}: ${uploaded.name ?? file.name}`);
        continue;
      }
    }

    // For local mode, convert to base64 so it persists in localStorage
    // Limit to 2MB to prevent localStorage quota errors
    let dataUrl = "";
    if (file.size > 2 * 1024 * 1024) {
      // If it's too large, just use object URL (won't persist but won't crash)
      dataUrl = URL.createObjectURL(file);
    } else {
      dataUrl = await toBase64(file);
    }

    const itemType =
      type === "image" ? "image" : type === "video" ? "video" : type === "audio" ? "audio" : "doc";
    mediaUrls.push({ type: itemType, url: dataUrl, name: file.name });
    media.push(`${labelType.toUpperCase()}: ${file.name} · metadata stripped`);
  }

  return { media, mediaUrls };
}
