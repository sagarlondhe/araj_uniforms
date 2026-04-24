import dbConnect from '../../../lib/dbConnect'
import Product from '../../../models/Product'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await dbConnect()
    
    // Count all active products that are not deleted
    const productCount = await Product.countDocuments({
      isActive: true,
      isDeleted: false
    })
    
    res.status(200).json({ count: productCount })
  } catch (error) {
    console.error('Error counting products:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}
