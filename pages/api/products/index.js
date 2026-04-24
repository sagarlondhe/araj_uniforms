import dbConnect from '../../../lib/dbConnect'
import Product from '../../../models/Product'

export default async function handler(req,res){
  await dbConnect()
  const { schoolId, class:cls, gender } = req.query
  const query = {}
  if(schoolId) query.schoolId = schoolId
  if(cls) query.class = Number(cls)
  if(gender) query.gender = gender
  const out = await Product.find(query).lean()
  res.status(200).json(out)
}
