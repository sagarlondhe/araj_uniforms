import dbConnect from '../../lib/dbConnect'
import School from '../../models/School'

export default async function handler(req, res) {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).end()
  }

  try {
    await dbConnect()
    
    if (req.method === 'POST') {
      console.log('Updating school logo...')
      
      // Find the school
      const school = await School.findById('69e395f49ce8e3d7c4babb3a')
      
      if (!school) {
        return res.status(404).json({ error: 'School not found' })
      }
      
      console.log('Current logo:', school.logo)
      
      // Set the logo from the product image
      const logoUrl = 'https://res.cloudinary.com/dmr0roowl/image/upload/v1776522765/uniforms/hzxgavrnn98v4rpydx4t.png'
      
      // Update using direct assignment and save
      school.logo = logoUrl
      const result = await school.save()
      
      console.log('Update result:', result)
      console.log('New logo:', school.logo)
      
      res.status(200).json({
        message: 'School logo updated successfully',
        schoolId: school._id,
        logo: school.logo,
        updatedAt: school.updatedAt
      })
    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('Update school logo error:', error)
    res.status(500).json({
      error: error.message,
      stack: error.stack
    })
  }
}
