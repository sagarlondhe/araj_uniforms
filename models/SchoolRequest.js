import mongoose from 'mongoose'

const SchoolRequestSchema = new mongoose.Schema({
  schoolName: { type: String, required: true },
  address: { type: String, required: true },
  classes: { type: [Number], required: true },
  logo: { type: String },
  contactName: { type: String, required: true },
  contactPhone: { type: String, required: true },
  contactEmail: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
})

// Check if model already exists to prevent OverwriteModelError
const SchoolRequest = mongoose.models.SchoolRequest || mongoose.model('SchoolRequest', SchoolRequestSchema)

export default SchoolRequest
