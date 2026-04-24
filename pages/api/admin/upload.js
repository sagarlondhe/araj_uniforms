import cloudinary from '../../../lib/cloudinary'

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    }
  }
}

import { requireAuth } from '../../../lib/auth'

export default async function handler(req,res){
  try{
    requireAuth(req)
  }catch(e){
    return res.status(401).json({ error: 'Unauthorized' })
  }

  if(req.method !== 'POST') return res.status(405).json({error:'Method not allowed'})
  const { image, width, height } = req.body
  if(!image) return res.status(400).json({error:'Missing image data'})

  try{
    const options = { folder: 'uniforms' }
    if(width || height){
      options.transformation = [{ width: width || undefined, height: height || undefined, crop: 'limit' }]
    }
    const result = await cloudinary.uploader.upload(image, options)
    return res.status(200).json({ url: result.secure_url, public_id: result.public_id })
  }catch(err){
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
