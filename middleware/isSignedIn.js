const jwt = require('jsonwebtoken')

const isSignedIn = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization

        // 🚨 check if header exists
        if (!authHeader) {
            return res.status(401).json({ err: 'No token provided' })
        }

        // 🚨 check correct format "Bearer TOKEN"
        const parts = authHeader.split(' ')
        if (parts.length !== 2) {
            return res.status(401).json({ err: 'Invalid token format' })
        }

        const token = parts[1]

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded.payload

        next()
    } catch (err) {
        console.log(err)
        res.status(401).json({ err: 'Invalid Token' })
    }
}

module.exports = isSignedIn