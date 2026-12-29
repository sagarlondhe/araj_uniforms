import dbConnect from '../../../lib/dbConnect'
import User from '../../../models/User'
import crypto from 'crypto'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await dbConnect()

    const { email } = req.body

    // Validate input
    if (!email) {
      return res.status(400).json({ message: 'Email is required' })
    }

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      // Don't reveal if user exists for security
      return res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' })
    }

    // Generate reset token
    const resetToken = user.generatePasswordResetToken()
    await user.save()

    // In a real application, you would send an email here
    // For demo purposes, we'll return the token (remove in production)
    const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`

    if (process.env.NODE_ENV !== 'production') {
      console.log('Password reset URL:', resetUrl)
    }

    // TODO: Implement email sending service
    // await sendPasswordResetEmail(user.email, resetUrl)

    res.status(200).json({ 
      message: 'If an account with that email exists, a password reset link has been sent.',
      // For development only - remove in production
      devInfo: process.env.NODE_ENV !== 'production' ? { resetToken, resetUrl } : undefined
    })

  } catch (error) {
    console.error('Forgot password error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}
