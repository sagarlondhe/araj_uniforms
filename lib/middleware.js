import { dbConnect } from './dbConnect'
import User from '../models/User'
import { verifyToken } from './auth'

export async function authenticate(req, res, next) {
  try {
    await dbConnect()

    // Get token from Authorization header or cookie
    const authHeader = req.headers.authorization
    const cookieToken = req.cookies.token
    
    let token = null
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7)
    } else if (cookieToken) {
      token = cookieToken
    }

    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' })
    }

    // Verify token
    const decoded = verifyToken(token)
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid token.' })
    }

    // Get user from database
    const user = await User.findById(decoded.userId).select('-password')
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User not found or inactive.' })
    }

    // Attach user to request
    req.user = user
    next()

  } catch (error) {
    console.error('Authentication error:', error)
    res.status(500).json({ message: 'Internal server error' })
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
      await authenticate(req, res, () => {})
      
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
