import { and, desc, eq, gt, sql } from 'drizzle-orm';
import pdf from 'pdf-parse/lib/pdf-parse.js';
import { z } from 'zod';
import { db } from '../db/client.js';
import { analyses, users } from '../db/schema.js';
import { analyzeResume } from '../services/analyzeResume.js';

const jobDescriptionSchema = z.string().trim().min(50).max(20000);

export async function createAnalysis(req, res) {
  const parsedDescription = jobDescriptionSchema.safeParse(req.body.jobDescription);
  if (!req.file) {
    return res.status(400).json({ error: 'Upload a PDF resume (maximum 5 MB).' });
  }
  if (!parsedDescription.success) {
    return res.status(400).json({ error: 'Job description must be between 50 and 20,000 characters.' });
  }

  const pdfData = await pdf(req.file.buffer);
  const resumeText = pdfData.text.replace(/\s+/g, ' ').trim();
  if (resumeText.length < 100) {
    return res.status(422).json({ error: 'This PDF has too little selectable text. Try a text-based PDF.' });
  }
  if (resumeText.length > 30000) {
    return res.status(413).json({ error: 'The extracted resume is too long (maximum 30,000 characters).' });
  }

  let result;
  try {
    result = await analyzeResume(resumeText, parsedDescription.data);
  } catch (error) {
    if (error.message === 'AI_NOT_CONFIGURED') {
      return res.status(503).json({ error: 'AI analysis is not configured on this server.' });
    }
    if (error.message === 'AI_INVALID_RESPONSE') {
      return res.status(502).json({ error: 'The AI returned an invalid result. Please retry.' });
    }
    throw error;
  }

  // Charge and persist together so a failed save cannot consume a credit.
  const analysis = await db.transaction(async (tx) => {
    const [chargedUser] = await tx.update(users)
      .set({ creditsRemaining: sql`${users.creditsRemaining} - 1` })
      .where(and(eq(users.id, req.user.id), gt(users.creditsRemaining, 0)))
      .returning({ id: users.id });
    if (!chargedUser) return null;

    const [saved] = await tx.insert(analyses).values({
      userId: req.user.id,
      jobTitle: result.jobTitle || 'Unknown role',
      companyName: result.companyName || null,
      resumeText,
      jobDescription: parsedDescription.data,
      atsScore: result.atsScore,
      missingKeywords: result.missingKeywords,
      bulletRewrites: result.bulletRewrites,
      interviewQuestions: result.interviewQuestions,
    }).returning();
    return saved;
  });

  if (!analysis) return res.status(402).json({ error: 'No analysis credits remaining.' });
  return res.status(201).json({ analysis });
}

export async function listAnalyses(req, res) {
  const rows = await db.select({
    id: analyses.id,
    jobTitle: analyses.jobTitle,
    companyName: analyses.companyName,
    atsScore: analyses.atsScore,
    createdAt: analyses.createdAt,
  }).from(analyses)
    .where(eq(analyses.userId, req.user.id))
    .orderBy(desc(analyses.createdAt))
    .limit(50);

  return res.json({ analyses: rows });
}

export async function getAnalysis(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid analysis id.' });
  }

  const [analysis] = await db.select().from(analyses)
    .where(and(eq(analyses.id, id), eq(analyses.userId, req.user.id)))
    .limit(1);
  if (!analysis) return res.status(404).json({ error: 'Analysis not found.' });
  return res.json({ analysis });
}
