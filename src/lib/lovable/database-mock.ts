// Mock database for development/testing without PostgreSQL
import { promises as fs } from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'members-db.json');

interface MemberRecord {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  profession: string;
  tagline: string | null;
  company: string;
  website: string | null;
  services: string[];
  referral: string | null;
  service_area: string | null;
  mobile: string;
  email: string;
  address: string | null;
  whatsapp: string | null;
  linkedin: string | null;
  notes: string | null;
  photo_data_url: string | null;
  attachments: Array<{ name: string; type: string; size: number }>;
}

interface Database {
  members: MemberRecord[];
}

async function readDb(): Promise<Database> {
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return { members: [] };
  }
}

async function writeDb(db: Database): Promise<void> {
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2));
}

export const pool = {
  query: async (sql: string, params: any[] = []) => {
    const db = await readDb();

    if (sql.includes('SELECT') && sql.includes('FROM public.bni_members')) {
      return { rows: db.members };
    }

    if (sql.includes('INSERT INTO public.bni_members')) {
      const id = crypto.randomUUID?.() || Math.random().toString(36).substr(2, 9);
      const created_at = new Date().toISOString();
      
      const newMember: MemberRecord = {
        id,
        created_at,
        first_name: params[0],
        last_name: params[1],
        profession: params[2],
        tagline: params[3],
        company: params[4],
        website: params[5],
        services: params[6],
        referral: params[7],
        service_area: params[8],
        mobile: params[9],
        email: params[10],
        address: params[11],
        whatsapp: params[12],
        linkedin: params[13],
        notes: params[14],
        photo_data_url: params[15],
        attachments: params[16],
      };

      db.members.push(newMember);
      await writeDb(db);
      return { rows: [{ id, created_at }] };
    }

    if (sql.includes('DELETE FROM public.bni_members')) {
      const id = params[0];
      db.members = db.members.filter((m) => m.id !== id);
      await writeDb(db);
      return { rows: [] };
    }

    if (sql.includes('UPDATE public.bni_members')) {
      const id = params[0];
      const idx = db.members.findIndex((m) => m.id === id);
      if (idx !== -1) {
        db.members[idx] = {
          ...db.members[idx],
          first_name: params[1],
          last_name: params[2],
          profession: params[3],
          tagline: params[4],
          company: params[5],
          website: params[6],
          services: params[7],
          referral: params[8],
          service_area: params[9],
          mobile: params[10],
          email: params[11],
          address: params[12],
          whatsapp: params[13],
          linkedin: params[14],
          notes: params[15],
          photo_data_url: params[16],
          attachments: params[17],
        };
        await writeDb(db);
      }
      return { rows: [{ id, created_at: db.members[idx]?.created_at }] };
    }

    return { rows: [] };
  },
};
