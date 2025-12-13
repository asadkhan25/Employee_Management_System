
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

console.log("Imports starting...");
import authRouter from './src/routes/auth.routes.js';
console.log("Auth loaded");
import departmentRouter from './src/routes/department.routes.js';
console.log("Dept loaded");
import employeeRouter from './src/routes/employee.routes.js';
console.log("Emp loaded");
import attendanceRouter from './src/routes/attendance.routes.js';
console.log("Att loaded");
import leaveRouter from './src/routes/leave.routes.js';
console.log("Leave loaded");
import dashboardRouter from './src/routes/dashboard.routes.js';
console.log("Dash loaded");

console.log("All imports successful");
