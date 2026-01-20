const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', index: true },
  label: { type: String, required: true, index: true },
  probability: { type: Number, required: true },
  confidence: { type: Number },  // Alias for probability
  source: { type: String, enum: ['video', 'image', 'browser-camera', 'webcam', 'esp32-capture', 'esp32', 'yolo-api'], default: 'video' },
  detectedAt: { type: Date, default: Date.now, index: true },
  location: { type: String, trim: true },
  propertyName: { type: String, trim: true },
  metadata: { type: mongoose.Schema.Types.Mixed }  // For extra data like bbox
}, { timestamps: true });

module.exports = mongoose.model('Detection', detectionSchema);