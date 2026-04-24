export default async function handler(req, res) {
  try {
    res.status(200).json({
      message: 'Basic API test working',
      timestamp: new Date().toISOString(),
      method: req.method,
      headers: req.headers
    })
  } catch (error) {
    console.error('Basic test error:', error)
    res.status(500).json({
      message: 'Basic test failed',
      error: error.message
    })
  }
}
