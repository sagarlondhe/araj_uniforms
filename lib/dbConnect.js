import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  // allow runtime to continue for dev; guard will throw when attempting to connect
  console.warn('Missing MONGODB_URI environment variable')
}

let cached = global._mongooseCache || (global._mongooseCache = { conn: null, promise: null })

async function dbConnect() {
  if (cached.conn) return cached.conn
  if (!MONGODB_URI) throw new Error('Please define the MONGODB_URI environment variable')

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      // use default options
    }).then((m) => m)
  }

  cached.conn = await cached.promise
  return cached.conn
}

export default dbConnect
