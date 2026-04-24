import dbConnect from '../../../lib/dbConnect'
import School from '../../../models/School'

export default async function handler(req, res){
  await dbConnect()
  if(req.method === 'GET'){
    const schools = await School.find({}).lean()
    return res.status(200).json(schools)
  }
  return res.status(405).json({error:'Method not allowed'})
}
