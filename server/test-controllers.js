
try {
    console.log("Importing Auth Controller...");
    await import('./src/controllers/auth.controller.js');
    console.log("PASS Auth Controller");

    console.log("Importing Department Controller...");
    await import('./src/controllers/department.controller.js');
    console.log("PASS Department Controller");

    console.log("Importing Employee Controller...");
    await import('./src/controllers/employee.controller.js');
    console.log("PASS Employee Controller");

    console.log("Importing Attendance Controller...");
    await import('./src/controllers/attendance.controller.js');
    console.log("PASS Attendance Controller");

    console.log("Importing Leave Controller...");
    await import('./src/controllers/leave.controller.js');
    console.log("PASS Leave Controller");

    console.log("Importing Dashboard Controller...");
    await import('./src/controllers/dashboard.controller.js');
    console.log("PASS Dashboard Controller");

} catch (e) {
    console.error("FAIL:", e);
}
