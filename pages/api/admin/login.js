import { signToken } from '../../../lib/auth'

export default async function handler(req,res){
  if(req.method !== 'POST') return res.status(405).json({error:'Method not allowed'})
  const { password } = req.body || {}
  if (!process.env.ADMIN_PW) {
    return res.status(500).json({ error: 'Admin authentication is not configured' })
  }
  const valid = password && password === process.env.ADMIN_PW
  if(!valid) return res.status(401).json({ error: 'Invalid credentials' })
  const token = signToken({ role: 'admin', adminPasswordAuth: true })
  return res.status(200).json({ token })
}
