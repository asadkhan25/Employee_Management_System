import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000/api';

async function verify() {
    console.log("Checking Backend Health...");

    // 1. Health Check
    try {
        const health = await fetch(`${BASE_URL}/health`);
        const healthData = await health.json();
        console.log(`[OK] Health Check: ${healthData.message}`);
    } catch (e) {
        console.error(`[FAIL] Server is not reachable at ${BASE_URL}`);
        return;
    }

    // 2. Login
    console.log("\nTesting Authentication...");
    try {
        const login = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@ems.com', password: 'admin' })
        });
        const loginData = await login.json();

        if (loginData.success) {
            console.log(`[OK] Login Successful. Token received.`);
            const token = loginData.token;

            // 3. Fetch Departments
            console.log("\nTesting Protected Route (Departments)...");
            const depts = await fetch(`${BASE_URL}/departments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const deptData = await depts.json();
            if (deptData.success) {
                console.log(`[OK] Departments Fetched: ${deptData.data.length} found.`);
                console.log("\n✅ BACKEND IS WORKING CORRECTLY!");
            } else {
                console.log(`[FAIL] Departments Fetch: ${deptData.error}`);
            }

        } else {
            console.log(`[FAIL] Login Failed: ${loginData.error}`);
        }
    } catch (e) {
        console.error(`[FAIL] Error during verification: ${e.message}`);
    }
}

verify();
