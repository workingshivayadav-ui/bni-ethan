import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { pool } from "@/lib/lovable/database";
import { uploadToCloudinary } from "@/lib/cloudinary";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_ATTACH_BYTES = 30 * 1024 * 1024;

const attachmentSchema = z.object({
  name: z.string().max(200),
  type: z.string().max(120),
  size: z.number().nonnegative(),
  dataUrl: z.string().startsWith("data:"),
});

const createSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  profession: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(120).optional().default(""),
  company: z.string().trim().min(1).max(160),
  website: z.string().trim().max(300).optional().default(""),
  services: z.array(z.string().trim().min(1).max(60)).min(1).max(12),
  referral: z.string().trim().max(400).optional().default(""),
  serviceArea: z.string().trim().max(160).optional().default(""),
  mobile: z.string().trim().min(5).max(30),
  email: z.string().trim().email().max(160),
  address: z.string().trim().max(400).optional().default(""),
  whatsapp: z.string().trim().max(30).optional().default(""),
  linkedin: z.string().trim().max(300).optional().default(""),
  notes: z.string().trim().max(600).optional().default(""),
  photoDataUrl: z.string().startsWith("data:").optional().nullable(),
  attachments: z.array(attachmentSchema).max(20).optional().default([]),
});

function estimateBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  return Math.floor((b64.length * 3) / 4);
}

export type MemberRow = {
  id: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  profession: string;
  tagline: string | null;
  company: string;
  website: string | null;
  services: string[];
  referral: string | null;
  serviceArea: string | null;
  mobile: string;
  email: string;
  address: string | null;
  whatsapp: string | null;
  linkedin: string | null;
  notes: string | null;
  photoDataUrl: string | null;
  attachments: Array<{ name: string; type: string; size: number }>;
};

function mapRow(r: any): MemberRow {
  return {
    id: r.id,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    firstName: r.first_name,
    lastName: r.last_name,
    profession: r.profession,
    tagline: r.tagline,
    company: r.company,
    website: r.website,
    services: r.services ?? [],
    referral: r.referral,
    serviceArea: r.service_area,
    mobile: r.mobile,
    email: r.email,
    address: r.address,
    whatsapp: r.whatsapp,
    linkedin: r.linkedin,
    notes: r.notes,
    photoDataUrl: r.photo_data_url,
    attachments: Array.isArray(r.attachments)
      ? r.attachments.map((a: any) => ({ name: a.name, type: a.type, size: a.size }))
      : [],
  };
}

export const listMembers = createServerFn({ method: "GET" }).handler(async () => {
  const { rows } = await pool.query(
    `SELECT id, created_at, first_name, last_name, profession, tagline, company,
            website, services, referral, service_area, mobile, email, address,
            whatsapp, linkedin, notes, photo_data_url, attachments
     FROM public.bni_members
     ORDER BY created_at DESC`
  );
  return { members: rows.map(mapRow) };
});

export const createMember = createServerFn({ method: "POST" })
  .inputValidator((input) => createSchema.parse(input))
  .handler(async ({ data }) => {
    // Upload photo to Cloudinary if provided
    let photoUrl: string | null = null;
    if (data.photoDataUrl) {
      if (estimateBytes(data.photoDataUrl) > MAX_PHOTO_BYTES) {
        throw new Error("Profile photo exceeds 5 MB limit.");
      }
      try {
        photoUrl = await uploadToCloudinary(data.photoDataUrl, 'bni-ethan/members-photos');
      } catch (error) {
        console.warn('Cloudinary upload failed, storing as base64:', error);
        photoUrl = data.photoDataUrl; // Fallback to base64
      }
    }

    // Process attachments
    let total = 0;
    const cleanAttachments = (data.attachments ?? []).map((a) => {
      const bytes = estimateBytes(a.dataUrl);
      if (bytes > MAX_ATTACHMENT_BYTES) {
        throw new Error(`Attachment "${a.name}" exceeds 10 MB limit.`);
      }
      total += bytes;
      return { ...a, size: a.size || bytes };
    });
    if (total > MAX_TOTAL_ATTACH_BYTES) {
      throw new Error("Total attachments exceed 30 MB. Please reduce file count or size.");
    }

    const { rows } = await pool.query(
      `INSERT INTO public.bni_members
       (first_name, last_name, profession, tagline, company, website, services,
        referral, service_area, mobile, email, address, whatsapp, linkedin,
        notes, photo_data_url, attachments)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb)
       RETURNING id, created_at`,
      [
        data.firstName,
        data.lastName,
        data.profession,
        data.tagline || null,
        data.company,
        data.website || null,
        data.services,
        data.referral || null,
        data.serviceArea || null,
        data.mobile,
        data.email,
        data.address || null,
        data.whatsapp || null,
        data.linkedin || null,
        data.notes || null,
        photoUrl,
        JSON.stringify(cleanAttachments),
      ]
    );
    return { id: rows[0].id as string, createdAt: String(rows[0].created_at) };
  });

export const getMember = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { rows } = await pool.query(
      `SELECT id, created_at, first_name, last_name, profession, tagline, company,
              website, services, referral, service_area, mobile, email, address,
              whatsapp, linkedin, notes, photo_data_url, attachments
       FROM public.bni_members
       WHERE id = $1`,
      [data.id]
    );
    if (rows.length === 0) {
      throw new Error("Member not found");
    }
    return { member: mapRow(rows[0]) };
  });

export const updateMember = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({
      id: z.string().uuid(),
      ...createSchema.shape,
    }).parse(input)
  )
  .handler(async ({ data }) => {
    const { id, ...updateData } = data;

    // Upload photo to Cloudinary if provided
    let photoUrl: string | null = null;
    if (updateData.photoDataUrl) {
      if (estimateBytes(updateData.photoDataUrl) > MAX_PHOTO_BYTES) {
        throw new Error("Profile photo exceeds 5 MB limit.");
      }
      try {
        photoUrl = await uploadToCloudinary(updateData.photoDataUrl, 'bni-ethan/members-photos', id);
      } catch (error) {
        console.warn('Cloudinary upload failed, storing as base64:', error);
        photoUrl = updateData.photoDataUrl; // Fallback to base64
      }
    }

    // Process attachments
    let total = 0;
    const cleanAttachments = (updateData.attachments ?? []).map((a) => {
      const bytes = estimateBytes(a.dataUrl);
      if (bytes > MAX_ATTACHMENT_BYTES) {
        throw new Error(`Attachment "${a.name}" exceeds 10 MB limit.`);
      }
      total += bytes;
      return { ...a, size: a.size || bytes };
    });
    if (total > MAX_TOTAL_ATTACH_BYTES) {
      throw new Error("Total attachments exceed 30 MB. Please reduce file count or size.");
    }

    const { rows } = await pool.query(
      `UPDATE public.bni_members
       SET first_name = $2, last_name = $3, profession = $4, tagline = $5,
           company = $6, website = $7, services = $8, referral = $9,
           service_area = $10, mobile = $11, email = $12, address = $13,
           whatsapp = $14, linkedin = $15, notes = $16, photo_data_url = $17,
           attachments = $18::jsonb
       WHERE id = $1
       RETURNING id, created_at`,
      [
        id,
        updateData.firstName,
        updateData.lastName,
        updateData.profession,
        updateData.tagline || null,
        updateData.company,
        updateData.website || null,
        updateData.services,
        updateData.referral || null,
        updateData.serviceArea || null,
        updateData.mobile,
        updateData.email,
        updateData.address || null,
        updateData.whatsapp || null,
        updateData.linkedin || null,
        updateData.notes || null,
        photoUrl,
        JSON.stringify(cleanAttachments),
      ]
    );
    if (rows.length === 0) {
      throw new Error("Member not found");
    }
    return { id: rows[0].id as string, updatedAt: String(rows[0].created_at) };
  });

export const deleteMember = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    await pool.query(`DELETE FROM public.bni_members WHERE id = $1`, [data.id]);
    return { ok: true };
  });
