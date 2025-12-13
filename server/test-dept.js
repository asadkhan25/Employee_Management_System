
try {
    console.log("Importing Dept Route...");
    await import('./src/routes/department.routes.js');
    console.log("PASS Dept Route");
} catch (e) {
    console.error("FAIL:", e);
}
