const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  positionAppliedFor: { type: String, required: true },
  currentPosition: { type: String, required: true },
  experienceYears: { type: Number, required: true },
  resumeFileName: { type: String, required: true },
  resumeData: { type: String, required: true }, 
  videoFileName: { type: String, required: true },
  videoData: { type: String, required: true }, 
  videoDuration: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Candidate', candidateSchema);
