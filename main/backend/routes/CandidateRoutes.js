const express = require('express');
const multer = require('multer');
const Candidate = require('../models/Candidate');

const router = express.Router();


const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
 
  limits: {
    fileSize: 5 * 1024 * 1024, 
    fieldSize: 50 * 1024 * 1024, 
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'), false);
  },
});


router.post('/submit', upload.single('resume'), async (req, res) => {
  try {
    const { firstName, lastName, positionAppliedFor, currentPosition, experienceYears, videoData, videoDuration } = req.body;

    if (!firstName || !lastName || !positionAppliedFor || !currentPosition || !experienceYears)
      return res.status(400).json({ error: 'All fields are required' });

    if (!req.file)
      return res.status(400).json({ error: 'Resume is required' });

    if (!videoData)
      return res.status(400).json({ error: 'Video recording is required' });

    if (videoDuration > 90)
      return res.status(400).json({ error: 'Video duration must not exceed 90 seconds' });

    const resumeBase64 = req.file.buffer.toString('base64');

    const candidate = new Candidate({
      firstName,
      lastName,
      positionAppliedFor,
      currentPosition,
      experienceYears: parseInt(experienceYears),
      resumeFileName: req.file.originalname,
      resumeData: resumeBase64,
      videoFileName: `video_${Date.now()}.webm`,
      videoData,
      videoDuration: parseFloat(videoDuration),
    });

    await candidate.save();

    res.status(201).json({
      message: 'Candidate information submitted successfully',
      candidateId: candidate._id,
    });
  } catch (error) {
    console.error('Error submitting candidate:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  }
});


router.get('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate)
      return res.status(404).json({ error: 'Candidate not found' });

    res.json(candidate);
  } catch (error) {
    console.error('Error fetching candidate:', error);
    res.status(500).json({ error: 'Server error' });
  }
});


router.get('/:id/resume', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate)
      return res.status(404).json({ error: 'Candidate not found' });

    const resumeBuffer = Buffer.from(candidate.resumeData, 'base64');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${candidate.resumeFileName}"`);
    res.send(resumeBuffer);
  } catch (error) {
    console.error('Error downloading resume:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
