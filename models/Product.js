import mongoose from 'mongoose'

const ProductSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  class: { type: Number },
  gender: { type: String },
  name: { type: String, required: true },
  sizes: { type: [String], default: [] },
  price: { type: Number, required: true },
  image: { type: String },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Soft delete method
ProductSchema.methods.softDelete = function() {
  this.isDeleted = true
  this.deletedAt = new Date()
  this.isActive = false
  return this.save()
}

// Restore method
ProductSchema.methods.restore = function() {
  this.isDeleted = false
  this.deletedAt = undefined
  this.isActive = true
  return this.save()
}

// Query middleware to exclude soft deleted documents by default
ProductSchema.pre(/^find/, function() {
  const query = this.getQuery()
  const includeDeleted = query.includeDeleted === true
  delete query.includeDeleted

  if (!includeDeleted) {
    this.where({ isDeleted: { $ne: true } })
  }
})

// Check if model already exists to prevent OverwriteModelError
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema)

export default Product
