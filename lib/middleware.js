import dbConnect from './dbConnect'
import User from '../models/User'
import { verifyToken } from './auth'

export async function authenticate(req, res, next) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers?.authorization || ''
    const cookieToken = req.cookies?.token
    
    let token = null
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7)
    } else if (cookieToken) {
      token = cookieToken
    }

    if (!token) {
      res.status(401).json({ message: 'Access denied. No token provided.' })
      return false
    }

    // Verify token
    const decoded = verifyToken(token)
    if (!decoded || !decoded.userId) {
      res.status(401).json({ message: 'Invalid token.' })
      return false
    }

    // Get user from database
    await dbConnect()
    const user = await User.findById(decoded.userId).select('-password')
    if (!user || !user.isActive) {
      res.status(401).json({ message: 'User not found or inactive.' })
      return false
    }

    // Attach user to request
    req.user = user
    if (next) next()
    return true

  } catch (error) {
    console.error('Authentication error:', error)
    res.status(500).json({ message: 'Internal server error' })
    return false
  }
}

export function authorize(roles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Access denied. User not authenticated.' })
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' })
    }

    next()
  }
}

// Wrapper for API routes that need authentication
export function withAuth(handler, roles = []) {
  return async (req, res) => {
    try {
      const authenticated = await authenticate(req, res)
      if (!authenticated) return
      
      if (roles.length && !roles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Access denied. Insufficient permissions.' })
      }

      return handler(req, res)
    } catch (error) {
      console.error('WithAuth error:', error)
      res.status(500).json({ message: 'Internal server error' })
    }
  }
}
