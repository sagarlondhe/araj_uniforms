import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || process.env.ADMIN_JWT_SECRET || process.env.NEXT_PUBLIC_ADMIN_PW || 'dev-secret'
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh-secret'

export function signToken(payload, expiresIn = '7d'){
  return jwt.sign(payload, SECRET, { expiresIn })
}

export function signRefreshToken(payload){
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '30d' })
}

export function verifyToken(token){
  try{
    return jwt.verify(token, SECRET)
  }catch(e){
    return null
  }
}

export function verifyRefreshToken(token){
  try{
    return jwt.verify(token, REFRESH_SECRET)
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
  
  if (!token) throw new Error('Unauthorized')
  
  const payload = verifyToken(token)
  if (!payload) throw new Error('Invalid token')
  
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
