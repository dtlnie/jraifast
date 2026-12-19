import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type, type Part } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Load public Firebase web API key for server-side ID token verification
function loadFirebaseWebApiKey(): string {
  const envKey = process.env.FIREBASE_WEB_API_KEY?.trim();
  if (envKey) return envKey;
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { apiKey?: unknown };
    return typeof raw.apiKey === 'string' ? raw.apiKey.trim() : '';
  } catch {
    return '';
  }
}

const FIREBASE_WEB_API_KEY = loadFirebaseWebApiKey();

const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    })
  : null;

// Allowed CORS origins derived from APP_URL + explicit local dev origins
function buildAllowedOrigins(): Set<string> {
  const set = new Set<string>();
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl) {
    try {
      set.add(new URL(appUrl).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }
  if (!isProd) {
    set.add(`http://localhost:${PORT}`);
    set.add(`http://127.0.0.1:${PORT}`);
  }
  return set;
}

const ALLOWED_ORIGINS = buildAllowedOrigins();

// Short-lived cache for verified Firebase ID tokens (keyed by SHA-256 hash)
const verifiedTokenCache = new Map<string, { uid: string; expiresAt: number }>();
const TOKEN_CACHE_TTL_MS = 60_000;

interface AuthenticatedRequest extends Request {
  authUid?: string;
}

async function verifyFirebaseIdToken(idToken: string): Promise<string | null> {
  if (!idToken || idToken.length > 4096 || !FIREBASE_WEB_API_KEY) return null;
  const tokenHash = crypto.createHash('sha256').update(idToken).digest('hex');
  const now = Date.now();
  const cached = verifiedTokenCache.get(tokenHash);
  if (cached && cached.expiresAt > now) {
    return cached.uid;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: controller.signal
      }
    );
    clearTimeout(timer);
    if (!resp.ok) return null;
    const data = (await resp.json()) as { users?: Array<{ localId?: unknown; disabled?: unknown }> };
    const user = Array.isArray(data.users) ? data.users[0] : null;
    if (!user || user.disabled === true || typeof user.localId !== 'string' || !user.localId) {
      return null;
    }

    if (verifiedTokenCache.size > 500) {
      for (const [key, entry] of verifiedTokenCache.entries()) {
        if (entry.expiresAt <= now) verifiedTokenCache.delete(key);
      }
    }
    verifiedTokenCache.set(tokenHash, { uid: user.localId, expiresAt: now + TOKEN_CACHE_TTL_MS });
    return user.localId;
  } catch {
    return null;
  }
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const uid = await verifyFirebaseIdToken(match[1]);
  if (!uid) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  req.authUid = uid;
  next();
}

// Simple fixed-window in-memory rate limiter (no blind X-Forwarded-For trust)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [k, b] of rateBuckets.entries()) {
      if (b.resetAt <= now) rateBuckets.delete(k);
    }
  }
  const current = rateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= maxRequests) {
    return false;
  }
  current.count += 1;
  return true;
}

function moderationRateLimit(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const windowMs = 15 * 60 * 1000;
  const ip = req.socket.remoteAddress || 'unknown';
  const ipAllowed = checkRateLimit(`mod:ip:${ip}`, 40, windowMs);
  const uidAllowed = req.authUid ? checkRateLimit(`mod:uid:${req.authUid}`, 25, windowMs) : true;
  if (!ipAllowed || !uidAllowed) {
    res.status(429).json({ error: 'Too many requests' });
    return;
  }
  next();
}

// Validate base64 image data URL AND check magic bytes
function hasMatchingImageMagicBytes(mimeType: string, buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/gif') {
    return buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38;
  }
  if (mimeType === 'image/webp') {
    return (
      buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
      buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
    );
  }
  return false;
}

function parseImageDataUrl(raw: unknown): { mimeType: string; data: string } | null {
  if (typeof raw !== 'string') return null;
  const match = raw.trim().match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  if (match[2].length > 2_500_000) return null;
  const headerSlice = Buffer.from(match[2].slice(0, 32), 'base64');
  if (!hasMatchingImageMagicBytes(match[1], headerSlice)) return null;
  return { mimeType: match[1], data: match[2] };
}

function buildContentSecurityPolicy(): string {
  const frameAncestors = isProd
    ? "'none'"
    : "'self' https://aistudio.google.com";
  const scriptSrc = "'self' https://apis.google.com https://www.gstatic.com";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://lh3.googleusercontent.com https://firebasestorage.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://dns.google https://apis.google.com https://www.gstatic.com https://www.googleapis.com https://firebase.googleapis.com https://firebaseinstallations.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com https://firebasestorage.googleapis.com https://animated-nuance-pg33w.firebaseapp.com",
    "frame-src 'self' https://animated-nuance-pg33w.firebaseapp.com https://accounts.google.com",
    "media-src 'self' blob: data: https://firebasestorage.googleapis.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`
  ].join('; ');
}

const SENSITIVE_PATH_PATTERN =
  /^\/(?:\.env(?:\..*)?|\.git(?:\/|$)|backup(?:\/|$)|server\.ts$|package(?:-lock)?\.json$|bun\.lock$|tsconfig\.json$|firestore\.rules$|firebase-blueprint\.json$|security(?:\/|$)|security_spec\.md$|walkthrough\.md$|AGENTS\.md$|CLAUDE\.md$)|(?:\.(?:map|sql|bak|log))$/i;

function isOriginAllowed(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // Same-origin or non-browser client
  if (ALLOWED_ORIGINS.has(origin)) return true;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // 1. Global security headers on every response (pages, API, static assets)
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
    res.setHeader('Content-Security-Policy', buildContentSecurityPolicy());
    if (isProd) {
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (SENSITIVE_PATH_PATTERN.test(req.path)) {
      res.status(404).type('text/plain').send('Not found');
      return;
    }
    next();
  });

  // 2. Explicit CORS allowlist on /api/* (never wildcard)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (origin) {
      if (!isOriginAllowed(req)) {
        res.status(403).json({ error: 'Origin not allowed' });
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Small global JSON limit; route-specific limit below for moderation payloads
  app.use('/api/moderate', express.json({ limit: '6mb' }));
  app.use(express.json({ limit: '100kb' }));

  // 3. Authenticated + rate-limited content moderation proxy
  app.post('/api/moderate', requireAuth, moderationRateLimit, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = (req.body || {}) as {
        text?: unknown;
        images?: unknown;
        videoFrames?: unknown;
      };
      const text = typeof body.text === 'string' ? body.text.trim().slice(0, 1000) : '';
      const rawImages = Array.isArray(body.images) ? body.images : [];
      const rawFrames = Array.isArray(body.videoFrames) ? body.videoFrames : [];

      const mediaParts: Part[] = [];
      for (const item of [...rawImages, ...rawFrames].slice(0, 6)) {
        const parsed = parseImageDataUrl(item);
        if (parsed) {
          mediaParts.push({
            inlineData: {
              mimeType: parsed.mimeType,
              data: parsed.data
            }
          });
        }
      }

      if (!text && mediaParts.length === 0) {
        res.json({ flagged: false, reason: '', category: 'ok' });
        return;
      }

      if (!ai) {
        res.json({ flagged: false, reason: '', category: 'ok', fallback: true });
        return;
      }

      const parts: Part[] = [
        ...mediaParts,
        {
          text:
            `Kiểm duyệt nội dung bài viết cộng đồng học ngôn ngữ JraiFast.\n` +
            `Văn bản bài viết: """${text || '(Không có văn bản, chỉ có hình ảnh/video)'}"""\n` +
            `Hãy đánh giá xem văn bản hoặc bất kỳ hình ảnh/khung hình video nào có chứa nội dung phản cảm: khỏa thân, khiêu dâm (NSFW/18+), bạo lực máu me, tự hại, ngôn từ thù ghét/xúc phạm nặng nề, lừa đảo/cờ bạc/link độc hại, hoặc spam rõ rệt hay không.`
        }
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'You are a strict community safety moderator for a Vietnamese-Jrai educational dictionary community app. ' +
            'Detect nudity/NSFW, sexual content, gore/extreme violence, hate speech, severe harassment/profanity, scams, or spam across text and attached images/video frames. ' +
            'Allow normal cultural photos, selfies, nature, study notes, food, daily life, and friendly questions. ' +
            'Respond strictly in JSON matching the schema. Write "reason" concisely in Vietnamese (<= 140 chars) if flagged, or empty string if safe.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              flagged: { type: Type.BOOLEAN },
              category: {
                type: Type.STRING,
                enum: ['ok', 'nsfw', 'violence', 'harassment', 'spam_scam', 'other']
              },
              reason: { type: Type.STRING }
            },
            required: ['flagged', 'category', 'reason']
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      });

      const rawText = response.text?.trim() || '{}';
      const parsed = JSON.parse(rawText) as {
        flagged?: boolean;
        category?: string;
        reason?: string;
      };

      const allowedCategories = new Set(['ok', 'nsfw', 'violence', 'harassment', 'spam_scam', 'other']);
      res.json({
        flagged: Boolean(parsed.flagged),
        category: typeof parsed.category === 'string' && allowedCategories.has(parsed.category) ? parsed.category : 'ok',
        reason: typeof parsed.reason === 'string' ? parsed.reason.trim().slice(0, 180) : ''
      });
    } catch (err) {
      console.error('Moderation API warning:', err instanceof Error ? err.message : 'Unknown error');
      res.json({ flagged: false, reason: '', category: 'ok', fallback: true });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa'
    });

    app.get(['/admin', '/admin/'], async (req, res, next) => {
      try {
        const htmlPath = path.resolve(__dirname, 'admin.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (e) {
        next(e);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        dotfiles: 'deny',
        index: 'index.html'
      })
    );
    app.get(['/admin', '/admin/'], (_req, res) => {
      res.sendFile(path.join(distDir, 'admin.html'));
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // 4. Global error handler (generic response only, no stack traces or internals)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const isBodyTooLarge = status === 413;
    const isBadJson = err instanceof SyntaxError && status === 400;
    if (!isBodyTooLarge && !isBadJson) {
      console.error('Unhandled server error:', err instanceof Error ? err.message : 'Unknown error');
    }
    const safeStatus = isBodyTooLarge ? 413 : isBadJson ? 400 : 500;
    res.status(safeStatus).json({
      error: isBodyTooLarge
        ? 'Request payload too large'
        : isBadJson
          ? 'Invalid request payload'
          : 'Something went wrong'
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JraiFast server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
