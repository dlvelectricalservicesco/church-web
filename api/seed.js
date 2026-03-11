import { db } from '@vercel/postgres';
import { readFile } from 'fs/promises';
import { join } from 'path';

export default async function handler(request, response) {
  try {
    const client = await db.connect();

    // Create table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS church_data (
        id SERIAL PRIMARY KEY,
        data JSONB NOT NULL
      );
    `);

    // Insert initial data if table is empty
    const checkResult = await client.query('SELECT COUNT(*) FROM church_data');
    if (parseInt(checkResult.rows[0].count) === 0) {
      const dataPath = join(process.cwd(), 'api', 'initial-data.json');
      const dataContent = await readFile(dataPath, 'utf8');
      const churchData = JSON.parse(dataContent);

      await client.query(`
        INSERT INTO church_data (id, data) 
        VALUES (1, $1)
      `, [JSON.stringify(churchData)]);
      return response.status(200).json({ success: true, message: 'Database seeded successfully' });
    }

    return response.status(200).json({ success: true, message: 'Database already seeded' });
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
