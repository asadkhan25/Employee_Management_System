import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import prisma from './lib/prisma.js';

import authRouter from './routes/auth.routes.js';
import departmentRouter from './routes/department.routes.js';
import employeeRouter from './routes/employee.routes.js';
import attendanceRouter from './routes/attendance.routes.js';
import leaveRouter from './routes/leave.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim())
    : true;

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

// Only serve local uploads directory outside Vercel's read-only serverless filesystem
if (!process.env.VERCEL) {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    app.use('/uploads', express.static(uploadDir));
}

// Routes
app.use('/api/auth', authRouter);
app.use('/api/departments', departmentRouter);
app.use('/api/employees', employeeRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/leaves', leaveRouter);
app.use('/api/dashboard', dashboardRouter);

// Health Check
app.get('/api/health', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'ok', database: 'connected', message: 'Server is running' });
    } catch (error) {
        res.status(500).json({ status: 'error', database: 'disconnected', error: error.message });
    }
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Global Error:", err);
    if (err.message === "Only images are allowed") {
        return res.status(400).json({ success: false, error: err.message });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, error: "File too large (Max 5MB)" });
    }
    return res.status(500).json({ success: false, error: err.message || "Internal Server Error" });
});

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export default app;
