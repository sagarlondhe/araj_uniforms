import cloudinary from '../../../lib/cloudinary'
import { parseImageDimension, validateImageDataUrl } from '../../../utils/imageUpload'

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    }
  }
}

import { requireAdmin } from '../../../lib/auth'

export default async function handler(req,res){
  try{
    await requireAdmin(req)
  }catch(error){
    if (!error.statusCode) console.error('Admin authorization error:', error)
    return res.status(error.statusCode || 500).json({
      error: error.statusCode === 403 ? 'Forbidden' : error.statusCode === 401 ? 'Unauthorized' : 'Internal server error'
    })
  }

  if(req.method !== 'POST') return res.status(405).json({error:'Method not allowed'})
  const { image, width, height } = req.body || {}
  const validation = validateImageDataUrl(image)
  if (!validation.valid) {
    const status = validation.reason === 'too-large' ? 413 : 400
    return res.status(status).json({
      error: validation.reason === 'too-large' ? 'Image exceeds the 5 MB limit' : 'Invalid image data'
    })
  }

  const parsedWidth = parseImageDimension(width)
  const parsedHeight = parseImageDimension(height)
  if (parsedWidth === null || parsedHeight === null) {
    return res.status(400).json({ error: 'Invalid image dimensions' })
  }

  try{
    const options = { folder: 'uniforms' }
    if(parsedWidth || parsedHeight){
      options.transformation = [{ width: parsedWidth, height: parsedHeight, crop: 'limit' }]
    }
    const result = await cloudinary.uploader.upload(image, options)
    return res.status(200).json({ url: result.secure_url, public_id: result.public_id })
  }catch(err){
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
