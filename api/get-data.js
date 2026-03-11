import { db } from '@vercel/postgres';

export default async function handler(request, response) {
  try {
    const client = await db.connect();
    const result = await client.query('SELECT * FROM church_data LIMIT 1');
    
    if (result.rows.length === 0) {
      return response.status(404).json({ error: 'No church data found' });
    }
    
    return response.status(200).json(result.rows[0].data);
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
