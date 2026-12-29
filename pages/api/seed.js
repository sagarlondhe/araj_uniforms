import dbConnect from '../../lib/dbConnect'
import School from '../../models/School'
import Product from '../../models/Product'
import { requireAdmin } from '../../lib/auth'

async function seedHandler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    await dbConnect()
    
    // Clear all existing data for testing
    await School.deleteMany({})
    await Product.deleteMany({})
    
    res.status(200).json({ 
      message: 'All static data cleared for testing',
      schoolsCleared: true,
      productsCleared: true
    })
  } catch (err) {
    console.error('Clear data error:', err)
    res.status(500).json({ error: err.message })
  }
}

export default async function handler(req, res) {
  try {
    await requireAdmin(req)
  } catch (error) {
    if (!error.statusCode) console.error('Seed authorization error:', error)
    const status = error.statusCode || 500
    return res.status(status).json({
      error: status === 401 ? 'Unauthorized' : status === 403 ? 'Forbidden' : 'Internal server error'
    })
  }

  return seedHandler(req, res)
}
