import { checkRateLimit } from './lib/rate-limit.js';

export default async function handler(request, response) {
    // CORS headers
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Security headers
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('X-XSS-Protection', '1; mode=block');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    if (request.method === 'OPTIONS') {
        return response.status(200).end();
    }
    
    if (request.method !== 'POST') {
        return response.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // Rate limiting
        const clientIp = request.headers['x-forwarded-for'] || request.socket.remoteAddress || 'unknown';
        const rateLimit = checkRateLimit(clientIp);
        
        if (!rateLimit.allowed) {
            return response.status(429).json({ 
                error: 'Too many attempts. Please try again later.',
                retryAfter: rateLimit.retryAfter 
            });
        }
        
        const { password } = request.body || {};
        
        // Input validation
        if (!password || typeof password !== 'string') {
            return response.status(400).json({ error: 'Password is required' });
        }
        
        if (password.length > 100) {
            return response.status(400).json({ error: 'Password too long' });
        }

        // Get admin password from env (NO FALLBACK - fail if not set)
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
        
        if (!ADMIN_PASSWORD) {
            console.error('ADMIN_PASSWORD not configured');
            return response.status(500).json({ error: 'Server misconfigured' });
        }

        // Simple comparison (TODO: use bcrypt when we add proper auth)
        if (password === ADMIN_PASSWORD) {
            // Generate a simple session token (NOT the password itself)
            // This is temporary until we implement JWT in the auth overhaul
            const token = generateToken();
            
            return response.status(200).json({ 
                success: true, 
                token: token 
            });
        } else {
            return response.status(401).json({ error: 'Unauthorized' });
        }
    } catch (error) {
        console.error('Auth error:', error);
        return response.status(500).json({ error: 'Internal server error' });
    }
}

function generateToken() {
    // Simple random token - will be replaced with JWT in auth overhaul
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    for (let i = 0; i < 32; i++) {
        token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
}
