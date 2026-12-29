import dbConnect from '../../../lib/dbConnect'
import School from '../../../models/School'

export default async function handler(req, res){
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    await dbConnect()
    const schools = await School.find({ isActive: true }).lean()
    return res.status(200).json(schools)
  } catch (error) {
    console.error('Failed to fetch schools:', error)
    return res.status(500).json({ error: 'Failed to fetch schools' })
  }
}
