import dbConnect from '../../lib/dbConnect'
import SchoolRequest from '../../models/SchoolRequest'
import { requireAdmin } from '../../lib/auth'
import { buildSchoolRequestWhatsappLink } from '../../utils/whatsapp'

export default async function handler(req, res) {
  await dbConnect()

  if (req.method === 'GET' || req.method === 'PATCH' || req.method === 'DELETE') {
    try {
      await requireAdmin(req)
    } catch (error) {
      if (!error.statusCode) console.error('School request authorization error:', error)
      const status = error.statusCode || 500
      return res.status(status).json({
        error: status === 403 ? 'Forbidden' : status === 401 ? 'Unauthorized' : 'Internal server error'
      })
    }
  }

  if (req.method === 'GET') {
    try {
      const requests = await SchoolRequest.find({}).sort({ createdAt: -1 })
      res.status(200).json(requests)
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch school requests' })
    }
  } else if (req.method === 'POST') {
    try {
      const { schoolName, address, classes, logo, contactName, contactPhone, contactEmail } = req.body

      if (!schoolName || !address || !classes || !contactName || !contactPhone) {
        return res.status(400).json({ error: 'Missing required fields' })
      }

      const schoolRequest = await SchoolRequest.create({
        schoolName,
        address,
        classes: Array.isArray(classes) ? classes : classes.split(',').map(c => parseInt(c.trim())),
        logo,
        contactName,
        contactPhone,
        contactEmail,
        status: 'pending'
      })

      res.status(201).json(schoolRequest)
    } catch (error) {
      console.error('Error creating school request:', error)
      res.status(500).json({ error: 'Failed to create school request' })
    }
  } else if (req.method === 'PATCH') {
    try {
      const { id, status, notes } = req.body

      if (!id || !status) {
        return res.status(400).json({ error: 'Missing required fields' })
      }

      const updatedRequest = await SchoolRequest.findByIdAndUpdate(
        id,
        { status, notes, updatedAt: Date.now() },
        { new: true }
      )

      if (!updatedRequest) {
        return res.status(404).json({ error: 'School request not found' })
      }

      // Generate WhatsApp link for approved/rejected requests
      let whatsappLink = null
      if (status === 'confirmed' || status === 'rejected') {
        whatsappLink = buildSchoolRequestWhatsappLink({
          phone: updatedRequest.contactPhone,
          schoolName: updatedRequest.schoolName,
          status: updatedRequest.status,
          contactName: updatedRequest.contactName,
          notes: updatedRequest.notes || ''
        })
      }

      res.status(200).json({ ...updatedRequest.toObject(), whatsappLink })
    } catch (error) {
      res.status(500).json({ error: 'Failed to update school request' })
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.query

      if (!id) {
        return res.status(400).json({ error: 'Missing request id' })
      }

      const deletedRequest = await SchoolRequest.findByIdAndDelete(id)

      if (!deletedRequest) {
        return res.status(404).json({ error: 'School request not found' })
      }

      res.status(200).json({ message: 'School request deleted successfully' })
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete school request' })
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' })
  }
}
