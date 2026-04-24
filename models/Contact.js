import mongoose from 'mongoose'

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['pending', 'read', 'replied'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
}, {
  timestamps: true
})

// Check if model already exists to prevent OverwriteModelError
const Contact = mongoose.models.Contact || mongoose.model('Contact', ContactSchema)

export default Contact
