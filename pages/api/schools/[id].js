import dbConnect from '../../../lib/dbConnect'
import School from '../../../models/School'

export default async function handler(req,res){
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { id } = req.query
  if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) {
    return res.status(400).json({ error: 'Invalid school id' })
  }

  try {
    await dbConnect()
    const school = await School.findOne({ _id: id, isActive: true }).lean()
    if (!school) return res.status(404).json({ error: 'School not found' })
    return res.status(200).json(school)
  } catch (error) {
    console.error('Failed to fetch school:', error)
    return res.status(500).json({ error: 'Failed to fetch school' })
  }
}
