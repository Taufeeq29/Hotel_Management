# Grand Aurelia Hotel Management System

A full-stack, production-style Hotel Management System built with **React (Vite + Tailwind CSS)**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Technology Stack

- **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts, React Hook Form, React Hot Toast
- **Backend:** Node.js, Express.js, JWT Authentication, bcryptjs, Helmet, Express Rate Limit, PDFKit, Morgan
- **Database:** MongoDB with Mongoose ODM

## User Roles & Access Control

1. **ADMIN:** Full system access, staff & user management, room inventory CRUD, bookings, billing, analytics, hotel settings.
2. **MANAGER:** Performance dashboard, occupancy & revenue analytics, bookings, room status, housekeeping oversight.
3. **RECEPTIONIST:** Customer registration, reservations, room allocation, guest check-in/check-out, invoicing, manual payment recording.
4. **CUSTOMER:** Browse & search rooms by dates, make reservations, view booking history, cancel eligible bookings, download PDF invoices, manage profile.
5. **HOUSEKEEPING:** View assigned cleaning tasks, mark rooms Clean (Available), Dirty, or Under Maintenance, notify reception.

## Installation & Setup

### 1. Backend Setup
```bash
cd hotel-management-system/backend
npm install
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in .env if needed
npm run seed   # Seeds 5 role accounts, 8 rooms, sample bookings, invoices, and tasks
npm run dev    # Starts backend on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd hotel-management-system/frontend
npm install
npm run dev    # Starts frontend on http://localhost:5173
```

## Test Accounts (Seeded)

All seeded accounts use password: `password123`

| Role | Email |
| :--- | :--- |
| **Admin** | `admin@hotel.com` |
| **Manager** | `manager@hotel.com` |
| **Receptionist** | `reception@hotel.com` |
| **Housekeeping** | `housekeeping@hotel.com` |
| **Customer** | `customer@hotel.com` |

## Key API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET/POST /api/auth/users`
- **Rooms:** `GET /api/rooms`, `GET /api/rooms/availability`, `POST /api/rooms`, `PUT /api/rooms/:id`, `DELETE /api/rooms/:id`
- **Bookings:** `GET/POST /api/bookings`, `PUT /api/bookings/:id`, `PATCH /api/bookings/:id/cancel`
- **Customers:** `GET/POST /api/customers`, `GET/PUT /api/customers/:id`
- **Allocations:** `GET/POST /api/allocations`, `PUT /api/allocations/:id`
- **Billing & Payments:** `GET/POST /api/invoices`, `GET /api/invoices/:id/pdf`, `GET/POST /api/payments`
- **Dashboard:** `GET /api/dashboard/stats`, `GET /api/dashboard/revenue`, `GET /api/dashboard/occupancy`
- **Housekeeping:** `GET/POST /api/housekeeping/tasks`, `PATCH /api/housekeeping/tasks/:id/status`
