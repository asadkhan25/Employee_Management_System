
try {
    console.log("Importing Emp Route...");
    await import('./src/routes/employee.routes.js');
    console.log("PASS Emp Route");
} catch (e) {
    console.error("FAIL:", e);
}
