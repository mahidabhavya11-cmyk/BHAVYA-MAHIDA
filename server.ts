import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze-frame', async (req: Request, res: Response) => {
    const startTime = Date.now();

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in server secrets.',
      });
      return;
    }

    const { imageBase64, mimeType, sectorName } = req.body ?? {};

    if (typeof imageBase64 !== 'string' || imageBase64.length < 32) {
      res.status(400).json({ error: 'Valid base64 image frame is required.' });
      return;
    }

    const cleanMime = typeof mimeType === 'string' && ALLOWED_MIME_TYPES.has(mimeType)
      ? mimeType
      : 'image/jpeg';

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const safeSector =
      typeof sectorName === 'string' && sectorName.trim()
        ? sectorName.trim().slice(0, 80)
        : 'Transit Corridor';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: cleanBase64,
              },
            },
            {
              text:
                `You are an authorized public safety CCTV triage assistant for Crimeguard AI inspecting a camera frame from ${safeSector}. ` +
                `Examine the image objectively for visible firearms/guns, bladed/sharp weapons (knives, machetes), or suspicious harmful/dangerous objects (unattended explosive-like packages, threatening tools). ` +
                `Do NOT identify private individuals by name or guess identity. Focus purely on object/hazard detection and scene safety. ` +
                `Set hazardDetected to true ONLY if a weapon or harmful object is genuinely visible. Otherwise set hazardDetected to false and detectedCategory to "Clear / Normal Scene".`,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hazardDetected: {
                type: Type.BOOLEAN,
                description: 'True only if a gun, bladed weapon, or harmful threat object is visible.',
              },
              detectedCategory: {
                type: Type.STRING,
                description:
                  'One of: "Firearm / Gun", "Bladed / Sharp Weapon", "Suspicious Harmful Object", or "Clear / Normal Scene".',
              },
              confidencePercent: {
                type: Type.INTEGER,
                description: 'Confidence percentage from 0 to 100.',
              },
              priorityScore: {
                type: Type.INTEGER,
                description: 'Authority priority scale 1 to 10 (9-10 for firearms, 7-8 for weapons/hazards, 1-2 for clear).',
              },
              observedDetails: {
                type: Type.STRING,
                description: 'One concise factual sentence describing what is visible in the frame.',
              },
              recommendedAction: {
                type: Type.STRING,
                description: 'One concise safety or officer verification action.',
              },
            },
            required: [
              'hazardDetected',
              'detectedCategory',
              'confidencePercent',
              'priorityScore',
              'observedDetails',
              'recommendedAction',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        hazardDetected: boolean;
        detectedCategory: string;
        confidencePercent: number;
        priorityScore: number;
        observedDetails: string;
        recommendedAction: string;
      };

      res.json({
        ...parsed,
        latencyMs: Date.now() - startTime,
        safeguardNote: 'Advisory AI flag — human officer confirmation required; no automated enforcement.',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Vision AI analysis failed.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Crimeguard AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
