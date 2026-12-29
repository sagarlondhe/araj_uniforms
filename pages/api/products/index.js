import dbConnect from '../../../lib/dbConnect'
import Product from '../../../models/Product'

export default async function handler(req,res){
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { schoolId, class: cls, gender } = req.query
  const query = { isActive: true }
  if (schoolId) query.schoolId = schoolId
  if (cls !== undefined) {
    if (Array.isArray(cls) || !/^\d+$/.test(cls)) {
      return res.status(400).json({ error: 'Invalid class' })
    }
    query.class = Number(cls)
  }
  if (gender) query.gender = gender

  try {
    await dbConnect()
    const products = await Product.find(query).lean()
    return res.status(200).json(products)
  } catch (error) {
    console.error('Failed to fetch products:', error)
    return res.status(500).json({ error: 'Failed to fetch products' })
  }
}
