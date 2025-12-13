# Postman API Guide - Employee Management System

This guide outlines how to use the EMS API using Postman. It includes environment setup, authentication flows, and detailed endpoint documentation.

---

## 🚀 1. Getting Started

### Prerequisites
*   [Postman Installed](https://www.postman.com/downloads/)
*   **Base URL**: `http://localhost:3000/api`

### Environment Variables
Create a new Environment in Postman (e.g., `EMS_Local`) and add the following variables:
*   `full_url`: `http://localhost:3000/api`
*   `token`: *(Leave blank initially, will be populated after login)*

---

## 🔐 2. Authentication

All protected routes require a Bearer Token.

### Login (Get Token)
*   **Method**: `POST`
*   **URL**: `{{full_url}}/auth/login`
*   **Body** (JSON):
    ```json
    {
        "email": "admin@ems.com",
        "password": "admin"
    }
    ```
*   **Test Script (Auto-set Token)**:
    ```javascript
    const response = pm.response.json();
    if (response.token) {
        pm.environment.set("token", response.token);
        console.log("Token set successfully");
    }
    ```

### Register (Create User/Employee)
*   **Method**: `POST`
*   **URL**: `{{full_url}}/auth/register`
*   **Body** (JSON):
    ```json
    {
        "name": "New Manager",
        "email": "manager@ems.com",
        "password": "password123",
        "role": "MANAGER"
    }
    ```
    *(Roles: `ADMIN`, `MANAGER`, `EMPLOYEE`)*

### Verify User (Me)
*   **Method**: `GET`
*   **URL**: `{{full_url}}/auth/verify`
*   **Headers**: `Authorization`: `Bearer {{token}}`

---

## 🏢 3. Departments
*Requires `ADMIN` or `MANAGER` role.*

### Get All Departments
*   **Method**: `GET`
*   **URL**: `{{full_url}}/department`

### Add New Department
*   **Method**: `POST`
*   **URL**: `{{full_url}}/department`
*   **Body** (JSON):
    ```json
    {
        "dep_name": "IT Department",
        "description": "Handles all tech infrastructure"
    }
    ```

### Update Department
*   **Method**: `PUT`
*   **URL**: `{{full_url}}/department/:id`
*   **Body** (JSON):
    ```json
    {
        "description": "Updated description text"
    }
    ```

### Delete Department
*   **Method**: `DELETE`
*   **URL**: `{{full_url}}/department/:id`

---

## 👥 4. Employees
*Requires `ADMIN` or `MANAGER` role.*

### Get All Employees
*   **Method**: `GET`
*   **URL**: `{{full_url}}/employee`

### Add New Employee
*   **Method**: `POST`
*   **URL**: `{{full_url}}/employee`
*   **Body** (FormData):
    *   `name`: "John Doe"
    *   `email`: "john@ems.com"
    *   `password`: "123456"
    *   `role`: "EMPLOYEE"
    *   `employeeId`: "EMP101"
    *   `department`: "65f2..." (Department MongoDB ID)
    *   `dob`: "1990-01-01"
    *   `gender`: "Male"
    *   `designation`: "Developer"
    *   `salary`: "50000"
    *   `image`: (File upload)

### Update Employee
*   **Method**: `PUT`
*   **URL**: `{{full_url}}/employee/:id`

---

## 📅 5. Attendance

### Clock In (Employee)
*   **Method**: `POST`
*   **URL**: `{{full_url}}/attendance/update`
*   **Body** (JSON):
    ```json
    {
        "status": "Present" // Optional, system detects automatically
    }
    ```

### Clock Out (Employee)
*   **Method**: `POST`
*   **URL**: `{{full_url}}/attendance/update`
*   *(Same endpoint, toggles status based on existing record)*

### Get Attendance Reports (Admin)
*   **Method**: `GET`
*   **URL**: `{{full_url}}/attendance`
*   **Params**: `?limit=5&skip=0`

---

## 📝 6. Leaves

### Apply for Leave
*   **Method**: `POST`
*   **URL**: `{{full_url}}/leave/add`
*   **Body** (JSON):
    ```json
    {
        "leaveType": "Sick Leave",
        "startDate": "2024-12-25",
        "endDate": "2024-12-26",
        "reason": "Medical appointment"
    }
    ```

### Get My Leaves
*   **Method**: `GET`
*   **URL**: `{{full_url}}/leave` (as Employee) Use `{{full_url}}/leave/:id` (as Admin for specific employee)

### Update Status (Admin/Manager)
*   **Method**: `PUT`
*   **URL**: `{{full_url}}/leave/:id`
*   **Body** (JSON):
    ```json
    {
        "status": "Approved" // or "Rejected"
    }
    ```

---

## 📊 7. Dashboard Stats
*   **Method**: `GET`
*   **URL**: `{{full_url}}/dashboard/summary`
*   **Response**: Returns counts for Employees, Departments, Leaves, and Salary paymounts.

---

### ⚠️ Common Errors
*   **401 Unauthorized**: Token is missing or invalid. Log in again.
*   **403 Forbidden**: You do not have permission (e.g., Employee trying to access Admin route).
*   **404 Not Found**: Endpoint or Resource ID is incorrect.
