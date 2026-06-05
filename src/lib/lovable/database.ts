// MongoDB Database Connection
import { MongoClient, Db } from 'mongodb';
import { randomUUID } from 'crypto';

const MONGODB_URL = process.env.MONGODB_URL;
let client: MongoClient | null = null;
let db: Db | null = null;

async function connectDB(): Promise<Db> {
  if (db) return db;
  
  if (!MONGODB_URL) {
    throw new Error('MONGODB_URL environment variable is not set');
  }

  try {
    client = new MongoClient(MONGODB_URL);
    await client.connect();
    db = client.db('nighthawks');
    
    // Create collection and indexes
    const collection = db.collection('bni_members');
    await collection.createIndex({ email: 1 });
    await collection.createIndex({ created_at: -1 });
    
    console.log('✅ Connected to MongoDB');
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    throw error;
  }
}

export const pool = {
  query: async (sql: string, params: any[] = []) => {
    try {
      const database = await connectDB();
      const collection = database.collection('bni_members');

      // SELECT all members
      if (sql.includes('SELECT') && sql.includes('FROM public.bni_members') && params.length === 0) {
        const members = await collection.find({}).sort({ created_at: -1 }).toArray();
        return { rows: members };
      }

      // SELECT by id
      if (sql.includes('SELECT') && sql.includes('WHERE id = $1')) {
        const id = params[0];
        const member = await collection.findOne({ id });
        return { rows: member ? [member] : [] };
      }

      // INSERT member
      if (sql.includes('INSERT INTO public.bni_members')) {
        const id = randomUUID();
        const created_at = new Date().toISOString();
        
        const newMember: any = {
          id,
          created_at,
          first_name: params[0],
          last_name: params[1],
          profession: params[2],
          tagline: params[3] || null,
          company: params[4],
          website: params[5] || null,
          services: params[6] || [],
          referral: params[7] || null,
          service_area: params[8] || null,
          mobile: params[9],
          email: params[10],
          address: params[11] || null,
          whatsapp: params[12] || null,
          linkedin: params[13] || null,
          notes: params[14] || null,
          photo_data_url: params[15] || null,
          attachments: params[16] || [],
        };

        await collection.insertOne(newMember);
        return { rows: [{ id, created_at }] };
      }

      // DELETE member
      if (sql.includes('DELETE FROM public.bni_members')) {
        const id = params[0];
        await collection.deleteOne({ id });
        return { rows: [] };
      }

      // UPDATE member
      if (sql.includes('UPDATE public.bni_members')) {
        const id = params[0];
        const updateData = {
          first_name: params[1],
          last_name: params[2],
          profession: params[3],
          tagline: params[4] || null,
          company: params[5],
          website: params[6] || null,
          services: params[7] || [],
          referral: params[8] || null,
          service_area: params[9] || null,
          mobile: params[10],
          email: params[11],
          address: params[12] || null,
          whatsapp: params[13] || null,
          linkedin: params[14] || null,
          notes: params[15] || null,
          photo_data_url: params[16] || null,
          attachments: params[17] || [],
        };

        const result = await collection.findOneAndUpdate(
          { id },
          { $set: updateData },
          { returnDocument: 'after' }
        );

        if (result.value) {
          return { rows: [{ id, created_at: result.value.created_at }] };
        }
        return { rows: [] };
      }

      return { rows: [] };
    } catch (error) {
      console.error('Database error:', error);
      throw error;
    }
  }
};

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('SIGINT', async () => {
    if (client) {
      await client.close();
      console.log('MongoDB connection closed');
    }
    process.exit(0);
  });
}
