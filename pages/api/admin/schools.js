import dbConnect from '../../../lib/dbConnect'
import School from '../../../models/School'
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

  await dbConnect()
  const method = req.method

  try{
    if(method === 'GET'){
      const { includeDeleted, onlyInactive } = req.query
      let query = {}
      
      // Handle query parameters
      if (includeDeleted === 'true') {
        query.includeDeleted = true
      }
      if (onlyInactive === 'true') {
        query.isActive = false
        query.isDeleted = false
      }
      
      const schools = await School.find(query).lean()
      return res.status(200).json(schools)
    }

    if(method === 'POST'){
      const payload = req.body
      if(!payload.name) return res.status(400).json({ error: 'Missing name' })
      
      // Remove _id to let MongoDB generate ObjectId automatically
      delete payload._id
      
      // Set default values for new fields
      payload.isActive = payload.isActive !== undefined ? payload.isActive : true
      payload.isDeleted = false
      
      const s = new School(payload)
      await s.save()
      return res.status(201).json(s)
    }

    if(method === 'PUT'){
      const {_id, ...rest} = req.body
      if(!_id) return res.status(400).json({error:'Missing _id'})
      if(rest.name === '') return res.status(400).json({ error: 'Invalid name' })
      
      // Don't allow isDeleted to be set via PUT (use DELETE endpoint instead)
      delete rest.isDeleted
      delete rest.deletedAt
      
      const updated = await School.findByIdAndUpdate(_id, rest, {new:true, upsert:false}).lean()
      if (!updated) {
        return res.status(404).json({error: 'School not found'})
      }
      return res.status(200).json(updated)
    }

    if(method === 'DELETE'){
      const { id, hard } = req.query
      if(!id) return res.status(400).json({error:'Missing id'})
      
      if (hard === 'true') {
        // Hard delete - permanently remove from database
        const deleted = await School.findByIdAndDelete(id)
        if (!deleted) {
          return res.status(404).json({error: 'School not found'})
        }
        return res.status(200).json({ok:true, message: 'School permanently deleted'})
      } else {
        // Soft delete - mark as deleted but keep in database
        const school = await School.findById(id)
        if (!school) {
          return res.status(404).json({error: 'School not found'})
        }
        await school.softDelete()
        return res.status(200).json({ok:true, message: 'School soft deleted'})
      }
    }

    // Additional endpoints for active/deactive functionality
    if(method === 'PATCH'){
      const { id, action } = req.body
      if(!id) return res.status(400).json({error:'Missing id'})
      if(!action) return res.status(400).json({error:'Missing action'})
      
      const school = await School.findById(id)
      if (!school) {
        return res.status(404).json({error: 'School not found'})
      }
      
      if (action === 'activate') {
        school.isActive = true
        await school.save()
        return res.status(200).json({ok:true, message: 'School activated'})
      } else if (action === 'deactivate') {
        school.isActive = false
        await school.save()
        return res.status(200).json({ok:true, message: 'School deactivated'})
      } else if (action === 'restore') {
        await school.restore()
        return res.status(200).json({ok:true, message: 'School restored'})
      } else {
        return res.status(400).json({error: 'Invalid action. Use activate, deactivate, or restore'})
      }
    }

    return res.status(405).json({error:'Method not allowed'})
  }catch(err){
    console.error(err)
    return res.status(500).json({error:err.message})
  }
}
