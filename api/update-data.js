import { db } from '@vercel/postgres';

export default async function handler(request, response) {
    if (request.method !== 'POST') {
        return response.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { data } = request.body;
        const authHeader = request.headers.authorization;
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

        if (authHeader !== ADMIN_PASSWORD) {
            return response.status(401).json({ error: 'Unauthorized' });
        }

        const client = await db.connect();

        // Upsert logic for single church data record
        await client.query(`
      INSERT INTO church_data (id, data) 
      VALUES (1, $1) 
      ON CONFLICT (id) DO UPDATE SET data = $1
    `, [JSON.stringify(data)]);

        return response.status(200).json({ success: true });
    } catch (error) {
        return response.status(500).json({ error: error.message });
    }
}
