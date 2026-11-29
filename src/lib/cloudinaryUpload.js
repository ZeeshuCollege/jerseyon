import { supabase } from './supabaseClient';

export const ALLOWED_LOGO_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_LOGO_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_LOGO_DIMENSION_PX = 4096;

export function validateLogoFileMetadata({ type, size }) {
  if (!ALLOWED_LOGO_MIME_TYPES.includes(type)) {
    return 'Unsupported file type. Upload PNG, JPG, or WebP only.';
  }
  if (size <= 0 || size > MAX_LOGO_SIZE_BYTES) {
    return 'File size must be under 5 MB.';
  }
  return null;
}

export async function readImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(objectUrl);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Invalid or corrupted image file.'));
    };
    img.src = objectUrl;
  });
}

export async function uploadLogoAsset(file) {
  const metaErr = validateLogoFileMetadata({ type: file.type, size: file.size });
  if (metaErr) {
    throw new Error(metaErr);
  }

  const dims = await readImageDimensions(file);
  if (dims.width > MAX_LOGO_DIMENSION_PX || dims.height > MAX_LOGO_DIMENSION_PX) {
    throw new Error(`Image dimensions must not exceed ${MAX_LOGO_DIMENSION_PX}x${MAX_LOGO_DIMENSION_PX}px.`);
  }

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
  const unsignedPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';

  // Path 1: Signed upload via Supabase Edge Function (recommended)
  if (supabase) {
    try {
      const { data: sigData, error: sigErr } = await supabase.functions.invoke(
        'cloudinary-upload-signature',
        { body: { folder: 'jersey-customer-uploads' } }
      );

      if (!sigErr && sigData?.signature) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('api_key', sigData.apiKey);
        formData.append('timestamp', String(sigData.timestamp));
        formData.append('signature', sigData.signature);
        formData.append('folder', sigData.folder);
        formData.append('public_id', sigData.publicId);
        formData.append('allowed_formats', sigData.allowedFormats);
        formData.append('overwrite', 'false');

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${sigData.cloudName}/image/upload`,
          { method: 'POST', body: formData }
        );
        if (!res.ok) {
          throw new Error('Cloudinary signed upload failed.');
        }
        const uploaded = await res.json();
        return {
          assetUrl: uploaded.secure_url,
          publicId: uploaded.public_id,
          localPreviewOnly: false,
        };
      }
    } catch {
      // Fall through cleanly if Edge Function is not deployed yet
    }
  }

  // Path 2: Restricted unsigned preset fallback if configured
  if (cloudName && unsignedPreset) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', unsignedPreset);
    formData.append('folder', 'jersey-customer-uploads');

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: 'POST', body: formData }
    );
    if (!res.ok) {
      throw new Error('Cloudinary preset upload rejected.');
    }
    const uploaded = await res.json();
    return {
      assetUrl: uploaded.secure_url,
      publicId: uploaded.public_id,
      localPreviewOnly: false,
    };
  }

  // Path 3: Local Data URL preview boundary when Cloudinary is not configured yet
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read local logo file.'));
    reader.readAsDataURL(file);
  });

  return {
    assetUrl: dataUrl,
    publicId: null,
    localPreviewOnly: true,
  };
}
