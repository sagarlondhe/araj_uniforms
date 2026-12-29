import dbConnect from '../../lib/dbConnect'
import School from '../../models/School'

export default async function handler(req, res) {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).end()
  }

  try {
    await dbConnect()
    
    if (req.method === 'POST') {
      console.log('Testing school creation...')
      
      // Create a minimal school with no _id
      const school = new School({
        name: 'Test School',
        address: 'Test Address',
        classes: [1, 2, 3]
      })
      
      console.log('School object before save:', school)
      console.log('School _id before save:', school._id)
      
      await school.save()
      
      console.log('School saved successfully with _id:', school._id)
      
      // Clean up
      await School.deleteOne({ _id: school._id })
      
      res.status(200).json({
        message: 'School creation test successful',
        schoolId: school._id
      })
    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('School test error:', error)
    res.status(500).json({
      message: 'School test failed',
      error: error.message,
      stack: error.stack
    })
  }
}
