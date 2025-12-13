
const test = async () => {
    try {
        console.log("Importing Auth Routes...");
        await import('./src/routes/auth.routes.js');
        console.log("PASS Auth Routes");
    } catch (e) { console.error("FAIL Auth:", e.message); }

    try {
        console.log("Importing Department Routes...");
        await import('./src/routes/department.routes.js');
        console.log("PASS Department Routes");
    } catch (e) { console.error("FAIL Dept:", e.message); }

    try {
        console.log("Importing Employee Routes...");
        await import('./src/routes/employee.routes.js');
        console.log("PASS Employee Routes");
    } catch (e) { console.error("FAIL Emp:", e.message); }

    try {
        console.log("Importing Attendance Routes...");
        await import('./src/routes/attendance.routes.js');
        console.log("PASS Attendance Routes");
    } catch (e) { console.error("FAIL Att:", e.message); }

    try {
        console.log("Importing Leave Routes...");
        await import('./src/routes/leave.routes.js');
        console.log("PASS Leave Routes");
    } catch (e) { console.error("FAIL Leave:", e.message); }

    try {
        console.log("Importing Dashboard Routes...");
        await import('./src/routes/dashboard.routes.js');
        console.log("PASS Dashboard Routes");
    } catch (e) { console.error("FAIL Dash:", e.message); }
}
test();
