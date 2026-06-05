// Cloudinary utility for image uploads
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Upload a base64 image to Cloudinary
 * @param dataUrl Base64 data URL (e.g., data:image/jpeg;base64,...)
 * @param folder Cloudinary folder (e.g., 'bni-ethan/members')
 * @param publicId Optional custom public ID
 */
export async function uploadToCloudinary(
  dataUrl: string,
  folder: string = 'bni-ethan/members',
  publicId?: string
): Promise<string> {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    console.warn('⚠️  Cloudinary not configured. Images will be stored as base64.');
    return dataUrl;
  }

  try {
    const result = await cloudinary.uploader.upload(dataUrl, {
      folder,
      public_id: publicId,
      resource_type: 'auto',
      overwrite: true,
    });

    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image');
  }
}

/**
 * Delete an image from Cloudinary
 */
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
  }
}

/**
 * Extract public ID from Cloudinary URL
 */
export function extractPublicIdFromUrl(url: string): string | null {
  const match = url.match(/\/([^\/]+)$/);
  return match ? match[1] : null;
}
