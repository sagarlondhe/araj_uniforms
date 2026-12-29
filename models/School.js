import mongoose from 'mongoose'

const SchoolSchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: { type: String },
  address: { type: String },
  classes: { type: [Number], default: [] },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Soft delete method
SchoolSchema.methods.softDelete = function() {
  this.isDeleted = true
  this.deletedAt = new Date()
  this.isActive = false
  return this.save()
}

// Restore method
SchoolSchema.methods.restore = function() {
  this.isDeleted = false
  this.deletedAt = undefined
  this.isActive = true
  return this.save()
}

// Query middleware to exclude soft deleted documents by default
SchoolSchema.pre(/^find/, function() {
  const query = this.getQuery()
  const includeDeleted = query.includeDeleted === true
  delete query.includeDeleted

  if (!includeDeleted) {
    this.where({ isDeleted: { $ne: true } })
  }
})

// Check if model already exists to prevent OverwriteModelError
const School = mongoose.models.School || mongoose.model('School', SchoolSchema)

export default School
