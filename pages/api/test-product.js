import dbConnect from '../../lib/dbConnect'
import Product from '../../models/Product'
import School from '../../models/School'

export default async function handler(req, res) {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).end()
  }

  try {
    await dbConnect()
    
    if (req.method === 'POST') {
      // First create a test school
      const school = new School({
        name: 'Test School for Product',
        address: 'Test Address',
        classes: [1, 2, 3, 4, 5]
      })
      await school.save()
      
      // Then create a product with the real school ObjectId
      const product = new Product({
        schoolId: school._id, // Use real ObjectId
        class: 5,
        gender: 'boys',
        name: 'Test Product',
        sizes: ['S', 'M', 'L'],
        price: 299,
        description: 'Test product description'
      })
      
      await product.save()
      
      // Clean up
      await Product.deleteOne({ _id: product._id })
      await School.deleteOne({ _id: school._id })
      
      res.status(200).json({
        message: 'Product creation test successful',
        schoolId: school._id,
        productId: product._id
      })
    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('Product test error:', error)
    res.status(500).json({
      message: 'Product test failed',
      error: error.message,
      stack: error.stack
    })
  }
}
