import { Router } from 'express';
import { createAnalysis, getAnalysis, listAnalyses } from '../controllers/analysisController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadResume } from '../middleware/uploadResume.js';

const router = Router();

router.use(authenticate);
router.post('/', uploadResume, createAnalysis);
router.get('/', listAnalyses);
router.get('/:id', getAnalysis);

export default router;
