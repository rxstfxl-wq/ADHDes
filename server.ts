import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractImagePart(imageInput?: string): { inlineData: { mimeType: string; data: string } } | null {
  if (!imageInput || typeof imageInput !== 'string') return null;

  if (imageInput.startsWith('data:image/')) {
    const match = imageInput.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) return null;
    return {
      inlineData: {
        mimeType: match[1],
        data: match[2],
      },
    };
  }

  if (imageInput.startsWith('/src/assets/')) {
    const assetsRoot = path.resolve(process.cwd(), 'src/assets');
    const resolved = path.resolve(process.cwd(), imageInput.slice(1));
    if (resolved.startsWith(assetsRoot) && fs.existsSync(resolved)) {
      const ext = path.extname(resolved).toLowerCase();
      const mimeType =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      const data = fs.readFileSync(resolved).toString('base64');
      return {
        inlineData: {
          mimeType,
          data,
        },
      };
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Extract Visual DNA (Style, Mood, Color System) from uploaded user drafts
  app.post('/api/ai/visual-dna', async (req, res) => {
    try {
      const { projectTitle, domain, draftNotes, imageUrls } = req.body as {
        projectTitle: string;
        domain: string;
        draftNotes: string[];
        imageUrls?: string[];
      };

      const ai = getAiClient();
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (Array.isArray(imageUrls)) {
        for (const url of imageUrls.slice(0, 3)) {
          const imgPart = extractImagePart(url);
          if (imgPart) parts.push(imgPart);
        }
      }

      parts.push({
        text: `Analyze the user's creative drafts and notes for project "${projectTitle}" (${domain}).
Draft notes: ${draftNotes.join(' | ') || 'Early visual draft'}.
Extract the creator's own established style, mood, a cohesive 5-hex-color palette grounded in the work, and tactile texture notes.`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'You are a neuro-inclusive visual art director. Preserve the artist’s own authentic style, mood, and palette without imposing generic templates. Return strictly valid JSON matching the schema.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              style: { type: Type.STRING },
              mood: { type: Type.STRING },
              palette: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              textureNotes: { type: Type.STRING },
            },
            required: ['style', 'mood', 'palette', 'textureNotes'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('AI visual-dna error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to extract Visual DNA.',
      });
    }
  });

  // 2. Style-, Mood- & Color-Locked AI Moodboard Generation
  app.post('/api/ai/moodboard', async (req, res) => {
    try {
      const { projectTitle, domain, promptFocus, visualDna, draftImage, stimulationProfile } =
        req.body as {
          projectTitle: string;
          domain: string;
          promptFocus: string;
          visualDna: {
            style: string;
            mood: string;
            palette: string[];
            textureNotes: string;
          };
          draftImage?: string;
          stimulationProfile?: string;
        };

      const ai = getAiClient();
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      const imgPart = extractImagePart(draftImage);
      if (imgPart) parts.push(imgPart);

      parts.push({
        text: `Create a cohesive 4-tile AI Inspo & Moodboard for "${projectTitle}" (${domain}).
Creator focus request: "${promptFocus || 'Fresh visual spark locked to existing drafts'}".
STRICT VISUAL DNA LOCK:
- Style: ${visualDna.style}
- Mood: ${visualDna.mood}
- Locked Hex Palette: ${visualDna.palette.join(', ')}
- Texture & Materiality: ${visualDna.textureNotes}
Stimulation profile: ${stimulationProfile || 'flip_flop'}.
Every tile hexColor MUST come from or harmonically stay locked to the creator's palette. Include a supportive, non-punitive stimulation curb tip.`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'You are a draft-grounded visual moodboard engine for neurodivergent creatives. Enforce strict style, mood, and color consistency with the uploaded draft. Keep copy warm, tactile, and zero-shame.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              lightingDirection: { type: Type.STRING },
              curbTip: { type: Type.STRING },
              tiles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    compositionCue: { type: Type.STRING },
                    textureNote: { type: Type.STRING },
                    hexColor: { type: Type.STRING },
                    shapeMotif: {
                      type: Type.STRING,
                      enum: ['grid', 'arch', 'wave', 'botanical', 'prism'],
                    },
                  },
                  required: ['title', 'compositionCue', 'textureNote', 'hexColor', 'shapeMotif'],
                },
              },
            },
            required: ['title', 'lightingDirection', 'curbTip', 'tiles'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('AI moodboard error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to generate AI moodboard.',
      });
    }
  });

  // 3. Stimulation-Aware Goal & Execution Assistant
  app.post('/api/ai/coach', async (req, res) => {
    try {
      const {
        projectTitle,
        domain,
        status,
        deadline,
        deliverableTarget,
        deliverablesCompleted,
        triggers,
        stimulationProfile,
        superpowers,
      } = req.body as {
        projectTitle: string;
        domain: string;
        status: string;
        deadline: string;
        deliverableTarget: number;
        deliverablesCompleted: number;
        triggers: string[];
        stimulationProfile: string;
        superpowers: string[];
      };

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 2 practical, non-punitive stimulation-curbing coaching cards for "${projectTitle}" (${domain}, status: ${status}).
Goals: ${deliverablesCompleted}/${deliverableTarget} deliverables completed, target deadline ${deadline}.
Creator Neuro-Creative Profile:
- Triggers: ${triggers.join(', ')}
- Stimulation thermostat: ${stimulationProfile}
- Superpowers: ${superpowers.join(', ')}
Never use guilt streaks, shaming language, or clinical/medical advice. Keep each actionStep doable in 10–20 minutes.`,
        config: {
          systemInstruction:
            'You are a non-medicinal neuro-inclusive creative coach inside ADHDes. Help creatives regulate under-stimulation or over-stimulation around deadlines and deliverable counts using creative craft methods.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tips: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    headline: { type: Type.STRING },
                    actionStep: { type: Type.STRING },
                    curbReason: { type: Type.STRING },
                  },
                  required: ['headline', 'actionStep', 'curbReason'],
                },
              },
            },
            required: ['tips'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('AI coach error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to generate coaching tips.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ADHDes server listening on http://localhost:${PORT}`);
  });
}

startServer();
