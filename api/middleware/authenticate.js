// middleware/authenticate.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
	const token = req.headers.authorization?.split(' ')[1];
	if (!token) {
		return res.status(401).json({ message: 'Unauthorized' });
	}

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		req.user = await User.findById(decoded.userId);
		console.log(decoded.userId);
		next();
	} catch (error) {
		console.error('Authentication error:', error);
		return res.status(401).json({ message: 'Unauthorized' });
	}
};

module.exports = authenticate;
