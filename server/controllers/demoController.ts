import { createHash } from 'node:crypto';
import { readFile, unlink } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import type { Request, Response } from 'express';
import { combinations, demoMode } from '../configs/demo.js';
import { prisma } from '../configs/prisma.js';
import { checkAndResetDailyCredits } from '../middlewares/dailyCredits.js';

export function getDemoMode(_req: Request, res: Response) {
  const samples = demoMode ? combinations.map(({ id, productName, aspectRatio, productUrl, modelUrl }) =>
    ({ id, productName, aspectRatio, productUrl, modelUrl })) : [];
  res.set('Cache-Control', 'no-store').json({ enabled: demoMode, samples });
}

const unsupported = 'Demo Mode supports selected sample images only. Choose a sample on Create and keep its original product, model and aspect ratio.';
const insufficient = 'Not enough credits or daily limit reached';
const hash = async (file: Express.Multer.File) =>
  createHash('sha256').update(await readFile(file.path)).digest('hex');

// The project is visible while processing. Only commit a charge together with a usable result.
async function finish(userId: string, id: string, kind: 'image' | 'video', url: string, cost: number, res: Response) {
  try {
    const readyAt = Date.now() + (kind === 'image' ? 5500 : 11000);
    const media = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
    if (!media.ok || !media.headers.get('content-type')?.startsWith(kind + '/')) throw new Error('Invalid demo media');
    await delay(Math.max(0, readyAt - Date.now()));

    await prisma.$transaction(async tx => {
      const debit = await tx.user.updateMany({
        where: { id: userId, credits: { gte: cost }, dailyCredits: { gte: cost } },
        data: { credits: { decrement: cost }, dailyCredits: { decrement: cost } }
      });
      if (!debit.count) throw new Error(insufficient);
      await tx.project.update({
        where: { id, userId, isGenerating: true },
        data: {
          ...(kind === 'image' ? { generatedImage: url } : { generatedVideo: url }),
          isGenerating: false, error: ''
        }
      });
    });
  } catch (error) {
    const lowBalance = error instanceof Error && error.message === insufficient;
    const message = lowBalance ? insufficient : 'Demo generation failed. Please try again.';
    await prisma.project.updateMany({
      where: { id, userId, isGenerating: true }, data: { isGenerating: false, error: message }
    });
    return res.status(lowBalance ? 403 : 503).json({ message });
  }
  return res.json(kind === 'image'
    ? { projectId: id, message: 'Demo image ready' }
    : { videoUrl: url, message: 'Demo video ready' });
}

export async function createDemoImage(req: Request, res: Response) {
  const files = Array.isArray(req.files) ? req.files : [];
  try {
    const { userId } = req.auth();
    const { name, productName, productDescription, userPrompt, aspectRatio } = req.body;
    if (!name?.trim() || !productName?.trim() || files.length !== 2 ||
        files.some(f => !f.mimetype.startsWith('image/') || !f.size || f.size > 1024 * 1024)) {
      return res.status(400).json({ message: 'Enter both names and upload two sample images up to 1 MB each.' });
    }
    // Generator appends the product first and the model second.
    const [productHash, modelHash] = await Promise.all(files.map(hash));
    const match = combinations.find(c =>
      c.productHash === productHash && c.modelHash === modelHash && c.aspectRatio === aspectRatio);
    if (!match) return res.status(422).json({ message: unsupported });

    const cost = 5;
    const user = await checkAndResetDailyCredits(userId);
    if (!user || user.credits < cost || user.dailyCredits < cost) {
      return res.status(403).json({ message: insufficient });
    }
    const project = await prisma.project.create({
      data: {
        userId, name, productName, productDescription, userPrompt, aspectRatio,
        uploadedImages: [match.productUrl, match.modelUrl], isGenerating: true
      }
    });
    return await finish(userId, project.id, 'image', match.generatedImage, cost, res);
  } catch (error) {
    console.error('Demo image failed', error);
    return res.status(500).json({ message: 'Unable to create demo image. Please retry.' });
  } finally {
    await Promise.allSettled(files.map(file => unlink(file.path)));
  }
}

export async function createDemoVideo(req: Request, res: Response) {
  const { userId } = req.auth();
  const id = req.body?.projectId;
  if (!id || typeof id !== 'string') return res.status(400).json({ message: 'Select a project first.' });
  try {
    const project = await prisma.project.findUnique({ where: { id, userId } });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const match = combinations.find(c =>
      c.generatedImage === project.generatedImage && c.aspectRatio === project.aspectRatio);
    if (!match) return res.status(422).json({ message: unsupported });

    const cost = 10;
    const user = await checkAndResetDailyCredits(userId);
    if (!user || user.credits < cost || user.dailyCredits < cost) {
      return res.status(403).json({ message: insufficient });
    }
    // Claim once, including when two tabs submit the same project simultaneously.
    const claim = await prisma.project.updateMany({
      where: { id, userId, generatedImage: match.generatedImage, generatedVideo: '', isGenerating: false },
      data: { isGenerating: true, error: '' }
    });
    if (!claim.count) return res.status(409).json({ message: 'Video already generated or in progress.' });
    return await finish(userId, id, 'video', match.generatedVideo, cost, res);
  } catch (error) {
    console.error('Demo video failed', error);
    return res.status(500).json({ message: 'Unable to create demo video. Please retry.' });
  }
}
