import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type, type Part } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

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

function parseImageDataUrl(raw: unknown): { mimeType: string; data: string } | null {
  if (typeof raw !== 'string') return null;
  const match = raw.trim().match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  if (match[2].length > 2_500_000) return null;
  return { mimeType: match[1], data: match[2] };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.post('/api/moderate', async (req: Request, res: Response) => {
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

      res.json({
        flagged: Boolean(parsed.flagged),
        category: typeof parsed.category === 'string' ? parsed.category : 'ok',
        reason: typeof parsed.reason === 'string' ? parsed.reason.trim().slice(0, 180) : ''
      });
    } catch (err) {
      console.error('Moderation API warning:', err);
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
    app.use(express.static(distDir));
    app.get(['/admin', '/admin/'], (_req, res) => {
      res.sendFile(path.join(distDir, 'admin.html'));
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JraiFast server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
