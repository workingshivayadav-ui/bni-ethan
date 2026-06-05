import { createFileRoute } from "@tanstack/react-router";
import { pool } from "@/lib/lovable/database";

function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = Array.isArray(v) ? v.join("; ") : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export const Route = createFileRoute("/api/members/export/csv")({
  server: {
    handlers: {
      GET: async () => {
        const { rows } = await pool.query(
          `SELECT created_at, first_name, last_name, profession, tagline,
                  company, website, services, referral, service_area,
                  mobile, email, address, whatsapp, linkedin, notes
           FROM public.bni_members
           ORDER BY created_at DESC`
        );
        const headers = [
          "Submitted",
          "First Name",
          "Last Name",
          "Profession",
          "Tagline",
          "Company",
          "Website",
          "Services",
          "Ideal Referral",
          "Service Area",
          "Mobile",
          "Email",
          "Address",
          "WhatsApp",
          "LinkedIn",
          "Notes",
        ];
        const lines = [headers.join(",")];
        for (const r of rows) {
          lines.push(
            [
              r.created_at,
              r.first_name,
              r.last_name,
              r.profession,
              r.tagline,
              r.company,
              r.website,
              r.services,
              r.referral,
              r.service_area,
              r.mobile,
              r.email,
              r.address,
              r.whatsapp,
              r.linkedin,
              r.notes,
            ]
              .map(csvEscape)
              .join(",")
          );
        }
        return new Response(lines.join("\n"), {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="bni-ethan-roster.csv"`,
          },
        });
      },
    },
  },
});
