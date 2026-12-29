import jwt from 'jsonwebtoken'
import dbConnect from './dbConnect'
import User from '../models/User'

function getSecret(name, legacyName) {
  const secret = process.env[name] || (legacyName && process.env[legacyName])
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    const error = new Error(`${name} must be configured with at least 32 characters`)
    error.code = 'AUTH_CONFIGURATION_ERROR'
    throw error
  }
  return secret
}

function authorizationError(message, statusCode) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

export function signToken(payload, expiresIn = '7d'){
  return jwt.sign(payload, getSecret('JWT_SECRET', 'ADMIN_JWT_SECRET'), { expiresIn })
}

export function signRefreshToken(payload){
  return jwt.sign(payload, getSecret('JWT_REFRESH_SECRET'), { expiresIn: '30d' })
}

export function verifyToken(token){
  const secret = getSecret('JWT_SECRET', 'ADMIN_JWT_SECRET')
  try{
    return jwt.verify(token, secret)
  }catch(e){
    return null
  }
}

export function verifyRefreshToken(token){
  const secret = getSecret('JWT_REFRESH_SECRET')
  try{
    return jwt.verify(token, secret)
  }catch(e){
    return null
  }
}

export function requireAuth(req){
  const auth = req.headers?.authorization || ''
  const cookieToken = req.cookies?.token
  
  let token = null
  
  if (auth && auth.startsWith('Bearer ')) {
    token = auth.substring(7)
  } else if (cookieToken) {
    token = cookieToken
  }
  
  if (!token) throw authorizationError('Unauthorized', 401)
  
  const payload = verifyToken(token)
  if (!payload) throw authorizationError('Invalid token', 401)
  
  return payload
}

export async function requireAdmin(req) {
  const payload = requireAuth(req)

  if (payload.role !== 'admin') {
    throw authorizationError('Forbidden', 403)
  }

  if (payload.adminPasswordAuth === true) {
    return payload
  }

  if (payload.adminUserAuth !== true || !payload.userId) {
    throw authorizationError('Forbidden', 403)
  }

  await dbConnect()
  const user = await User.findById(payload.userId).select('role isActive')
  if (!user || user.role !== 'admin' || !user.isActive) {
    throw authorizationError('Forbidden', 403)
  }

  return payload
}

export function extractTokenFromRequest(req) {
  const auth = req.headers?.authorization || ''
  const cookieToken = req.cookies?.token
  
  if (auth && auth.startsWith('Bearer ')) {
    return auth.substring(7)
  } else if (cookieToken) {
    return cookieToken
  }
  
  return null
}

export function generatePasswordResetUrl(token, baseUrl = null) {
  const base = baseUrl || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  return `${base}/reset-password?token=${token}`
}

export function isTokenExpired(token) {
  try {
    const decoded = jwt.decode(token)
    if (!decoded || !decoded.exp) return true
    
    return Date.now() >= decoded.exp * 1000
  } catch (error) {
    return true
  }
}
