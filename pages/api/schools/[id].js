import dbConnect from '../../../lib/dbConnect'
import School from '../../../models/School'

export default async function handler(req,res){
  const { id } = req.query
  await dbConnect()
  const s = await School.findById(id).lean()
  if(!s) return res.status(404).json({error:'not found'})
  res.status(200).json(s)
}
