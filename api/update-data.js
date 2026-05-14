import { db } from '@vercel/postgres';

export default async function handler(request, response) {
    // Security headers
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('X-XSS-Protection', '1; mode=block');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    if (request.method !== 'POST') {
        return response.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { data } = request.body || {};
        
        // Input validation
        if (!data || typeof data !== 'object') {
            return response.status(400).json({ error: 'Data is required' });
        }
        
        // Validate data structure to prevent injection
        const sanitizedData = sanitizeData(data);
        
        const authHeader = request.headers.authorization;
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
        
        if (!ADMIN_PASSWORD) {
            console.error('ADMIN_PASSWORD not configured');
            return response.status(500).json({ error: 'Server misconfigured' });
        }

        if (authHeader !== ADMIN_PASSWORD) {
            return response.status(401).json({ error: 'Unauthorized' });
        }

        const client = await db.connect();

        // Upsert logic for single church data record
        await client.query(`
      INSERT INTO church_data (id, data) 
      VALUES (1, $1) 
      ON CONFLICT (id) DO UPDATE SET data = $1
    `, [JSON.stringify(sanitizedData)]);

        return response.status(200).json({ success: true });
    } catch (error) {
        console.error('Update error:', error);
        return response.status(500).json({ error: 'Internal server error' });
    }
}

function sanitizeData(data) {
    // Basic sanitization - remove any potential script tags
    const stringified = JSON.stringify(data);
    const sanitized = stringified
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script\s*>/gi, '')
        .replace(/javascript:/gi, '');
    
    return JSON.parse(sanitized);
}
