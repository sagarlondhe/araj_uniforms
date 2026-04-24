import dbConnect from '../../lib/dbConnect'
import Contact from '../../models/Contact'

export default async function handler(req, res) {
  await dbConnect()

  if (req.method === 'POST') {
    try {
      const { name, email, phone, subject, message } = req.body

      // Validation
      if (!name || !email || !phone || !subject || !message) {
        return res.status(400).json({ error: 'All fields are required' })
      }

      // Email validation
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Invalid email address' })
      }

      // Phone validation (10-digit Indian mobile)
      if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) {
        return res.status(400).json({ error: 'Invalid phone number' })
      }

      const contact = await Contact.create({
        name,
        email,
        phone,
        subject,
        message,
        status: 'pending'
      })

      res.status(201).json({ 
        success: true, 
        message: 'Message sent successfully',
        contact 
      })
    } catch (error) {
      console.error('Error creating contact:', error)
      res.status(500).json({ error: 'Failed to send message' })
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' })
  }
}
