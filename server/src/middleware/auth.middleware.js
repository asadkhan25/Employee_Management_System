import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';

export const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, error: "Token Not Provided" });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ success: false, error: "Server configuration error: JWT_SECRET is not set" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return res.status(401).json({ success: false, error: "Token Not Valid" });
        }

        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user) {
            return res.status(404).json({ success: false, error: "User Not Found" });
        }

        req.user = { id: user.id, name: user.name, role: user.role, avatar: user.avatar, banner: user.banner };
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, error: "Token Not Valid" });
        }
        return res.status(500).json({ success: false, error: "Server Error" });
    }
};
