import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function daysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(0, 0, 0, 0);
    return d;
}

function daysFromNow(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
}

async function main() {
    console.log('Seeding EMS Pro portfolio demo data...');

    const currentYear = new Date().getFullYear();

    // 1. Seed Demo Users (Admin, Manager, Employees)
    const demoAccounts = [
        {
            email: 'admin@ems.com',
            password: 'admin',
            name: 'Admin User',
            role: 'ADMIN',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80',
            banner: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1400&q=80'
        },
        {
            email: 'manager@ems.com',
            password: 'manager123',
            name: 'Sara Khan',
            role: 'MANAGER',
            avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
            banner: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1400&q=80'
        },
        {
            email: 'employee@ems.com',
            password: 'employee123',
            name: 'Ali Raza',
            role: 'EMPLOYEE',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
            banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80'
        },
        {
            email: 'ayesha@ems.com',
            password: 'password123',
            name: 'Ayesha Malik',
            role: 'MANAGER',
            avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&q=80'
        },
        {
            email: 'usman@ems.com',
            password: 'password123',
            name: 'Usman Tariq',
            role: 'EMPLOYEE',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80'
        },
        {
            email: 'zainab@ems.com',
            password: 'password123',
            name: 'Zainab Noor',
            role: 'EMPLOYEE',
            avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80'
        },
        {
            email: 'hamza@ems.com',
            password: 'password123',
            name: 'Hamza Sheikh',
            role: 'EMPLOYEE',
            avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=256&q=80'
        },
        {
            email: 'bilal@ems.com',
            password: 'password123',
            name: 'Bilal Ahmed',
            role: 'EMPLOYEE',
            avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=256&q=80'
        }
    ];

    const usersByEmail = {};
    for (const acc of demoAccounts) {
        const hashedPassword = await bcrypt.hash(acc.password, 10);
        const user = await prisma.user.upsert({
            where: { email: acc.email },
            update: {
                name: acc.name,
                role: acc.role,
                avatar: acc.avatar,
                ...(acc.banner && { banner: acc.banner })
            },
            create: {
                name: acc.name,
                email: acc.email,
                password: hashedPassword,
                role: acc.role,
                avatar: acc.avatar,
                banner: acc.banner || null
            }
        });
        usersByEmail[acc.email] = user;
    }

    // 2. Seed Departments (idempotent by name)
    const departmentDefs = [
        {
            name: 'Engineering',
            description: 'Full-stack product engineering, cloud architecture, and QA.',
            managerId: usersByEmail['manager@ems.com'].id
        },
        {
            name: 'Human Resources',
            description: 'Talent acquisition, onboarding, payroll, and employee culture.',
            managerId: usersByEmail['ayesha@ems.com'].id
        },
        {
            name: 'Design & Product',
            description: 'UI/UX design systems, product strategy, and user research.',
            managerId: usersByEmail['manager@ems.com'].id
        },
        {
            name: 'Sales & Marketing',
            description: 'Growth campaigns, enterprise partnerships, and customer success.',
            managerId: usersByEmail['admin@ems.com'].id
        }
    ];

    const deptsByName = {};
    for (const deptDef of departmentDefs) {
        let dept = await prisma.department.findFirst({ where: { name: deptDef.name } });
        if (!dept) {
            dept = await prisma.department.create({ data: deptDef });
        } else {
            dept = await prisma.department.update({
                where: { id: dept.id },
                data: { description: deptDef.description, managerId: deptDef.managerId }
            });
        }
        deptsByName[dept.name] = dept;
    }

    // 3. Seed Employees
    const employeeDefs = [
        {
            email: 'manager@ems.com',
            employeeId: 'EMP-101',
            department: 'Engineering',
            position: 'Engineering Manager',
            salary: 125000,
            joinDate: new Date('2023-02-15'),
            phone: '+92 300 1122334',
            address: 'Lahore, Pakistan'
        },
        {
            email: 'employee@ems.com',
            employeeId: 'EMP-102',
            department: 'Engineering',
            position: 'Senior Frontend Developer',
            salary: 92000,
            joinDate: new Date('2023-07-01'),
            phone: '+92 321 4455667',
            address: 'Islamabad, Pakistan'
        },
        {
            email: 'ayesha@ems.com',
            employeeId: 'EMP-103',
            department: 'Human Resources',
            position: 'HR Manager',
            salary: 98000,
            joinDate: new Date('2022-11-10'),
            phone: '+92 333 7788990',
            address: 'Karachi, Pakistan'
        },
        {
            email: 'usman@ems.com',
            employeeId: 'EMP-104',
            department: 'Engineering',
            position: 'Backend Engineer',
            salary: 88000,
            joinDate: new Date('2024-01-20'),
            phone: '+92 345 9988776',
            address: 'Lahore, Pakistan'
        },
        {
            email: 'zainab@ems.com',
            employeeId: 'EMP-105',
            department: 'Design & Product',
            position: 'Lead UI/UX Designer',
            salary: 95000,
            joinDate: new Date('2023-05-12'),
            phone: '+92 312 6655443',
            address: 'Islamabad, Pakistan'
        },
        {
            email: 'hamza@ems.com',
            employeeId: 'EMP-106',
            department: 'Sales & Marketing',
            position: 'Growth Specialist',
            salary: 72000,
            joinDate: new Date('2024-04-03'),
            phone: '+92 301 2233445',
            address: 'Karachi, Pakistan'
        },
        {
            email: 'bilal@ems.com',
            employeeId: 'EMP-107',
            department: 'Design & Product',
            position: 'Product Analyst',
            salary: 79000,
            joinDate: new Date('2024-06-18'),
            phone: '+92 334 5566778',
            address: 'Lahore, Pakistan'
        }
    ];

    const employeesByEmail = {};
    for (const empDef of employeeDefs) {
        const user = usersByEmail[empDef.email];
        const dept = deptsByName[empDef.department];

        const emp = await prisma.employee.upsert({
            where: { employeeId: empDef.employeeId },
            update: {
                userId: user.id,
                departmentId: dept.id,
                position: empDef.position,
                salary: empDef.salary,
                phone: empDef.phone,
                address: empDef.address,
                status: 'ACTIVE'
            },
            create: {
                userId: user.id,
                employeeId: empDef.employeeId,
                departmentId: dept.id,
                position: empDef.position,
                salary: empDef.salary,
                joinDate: empDef.joinDate,
                phone: empDef.phone,
                address: empDef.address,
                status: 'ACTIVE'
            }
        });
        employeesByEmail[empDef.email] = emp;

        // Ensure current year LeaveBalance exists
        await prisma.leaveBalance.upsert({
            where: {
                employeeId_year: {
                    employeeId: emp.id,
                    year: currentYear
                }
            },
            update: {},
            create: {
                employeeId: emp.id,
                year: currentYear,
                sickLeave: 10,
                vacationLeave: 20,
                personalLeave: 5
            }
        });
    }

    // 4. Seed Attendance History (Past 14 days for rich Dashboard charts)
    const empList = Object.values(employeesByEmail);
    for (let dayOffset = 13; dayOffset >= 1; dayOffset--) {
        const recordDate = daysAgo(dayOffset);
        const dayOfWeek = recordDate.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) continue; // skip weekends

        for (let idx = 0; idx < empList.length; idx++) {
            const emp = empList[idx];
            let status = 'PRESENT';
            if ((dayOffset + idx) % 11 === 0) status = 'ABSENT';
            else if ((dayOffset + idx) % 7 === 0) status = 'LATE';

            const checkInTime = new Date(recordDate);
            checkInTime.setHours(status === 'LATE' ? 10 : 9, status === 'LATE' ? 15 : 0, 0, 0);

            const checkOutTime = new Date(recordDate);
            checkOutTime.setHours(17, 30, 0, 0);

            await prisma.attendance.upsert({
                where: {
                    employeeId_date: {
                        employeeId: emp.id,
                        date: recordDate
                    }
                },
                update: {},
                create: {
                    employeeId: emp.id,
                    date: recordDate,
                    checkIn: status === 'ABSENT' ? null : checkInTime,
                    checkOut: status === 'ABSENT' ? null : checkOutTime,
                    status
                }
            });
        }
    }

    // Seed today's attendance for some teammates (leave Ali Raza / employee@ems.com ready to Check In live!)
    const todayDate = daysAgo(0);
    for (const email of ['manager@ems.com', 'ayesha@ems.com', 'usman@ems.com', 'zainab@ems.com']) {
        const emp = employeesByEmail[email];
        const checkInTime = new Date(todayDate);
        checkInTime.setHours(9, 5, 0, 0);
        await prisma.attendance.upsert({
            where: {
                employeeId_date: {
                    employeeId: emp.id,
                    date: todayDate
                }
            },
            update: {},
            create: {
                employeeId: emp.id,
                date: todayDate,
                checkIn: checkInTime,
                status: 'PRESENT'
            }
        });
    }

    // 5. Seed Sample Leave Requests (only if none exist yet)
    const existingLeavesCount = await prisma.leaveRequest.count();
    if (existingLeavesCount === 0) {
        await prisma.leaveRequest.createMany({
            data: [
                {
                    employeeId: employeesByEmail['employee@ems.com'].id,
                    leaveType: 'VACATION',
                    startDate: daysFromNow(5),
                    endDate: daysFromNow(7),
                    days: 3,
                    reason: 'Family trip to northern areas',
                    status: 'PENDING'
                },
                {
                    employeeId: employeesByEmail['employee@ems.com'].id,
                    leaveType: 'SICK',
                    startDate: daysAgo(10),
                    endDate: daysAgo(9),
                    days: 2,
                    reason: 'Seasonal flu and rest',
                    status: 'APPROVED',
                    approvedBy: usersByEmail['manager@ems.com'].id,
                    approvedAt: daysAgo(9)
                },
                {
                    employeeId: employeesByEmail['usman@ems.com'].id,
                    leaveType: 'PERSONAL',
                    startDate: daysFromNow(3),
                    endDate: daysFromNow(4),
                    days: 2,
                    reason: 'Attending sibling wedding ceremony',
                    status: 'PENDING'
                },
                {
                    employeeId: employeesByEmail['zainab@ems.com'].id,
                    leaveType: 'SICK',
                    startDate: daysAgo(4),
                    endDate: daysAgo(4),
                    days: 1,
                    reason: 'Dental appointment',
                    status: 'APPROVED',
                    approvedBy: usersByEmail['admin@ems.com'].id,
                    approvedAt: daysAgo(4)
                },
                {
                    employeeId: employeesByEmail['hamza@ems.com'].id,
                    leaveType: 'EMERGENCY',
                    startDate: daysAgo(6),
                    endDate: daysAgo(5),
                    days: 2,
                    reason: 'Urgent travel',
                    status: 'REJECTED',
                    approvedBy: usersByEmail['admin@ems.com'].id,
                    approvedAt: daysAgo(6)
                }
            ]
        });
    }

    console.log('Seed complete! Demo accounts:');
    console.log('  Admin:    admin@ems.com / admin');
    console.log('  Manager:  manager@ems.com / manager123');
    console.log('  Employee: employee@ems.com / employee123');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
