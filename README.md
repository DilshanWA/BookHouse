# BookHouse

BookHouse is a full-stack book rental application built with React, Express, Prisma, and MongoDB. Users can browse the catalog, view book details, manage a rental cart, place orders, and view their rental history.

## Features

- User registration and login with JWT cookie authentication
- Book catalog with category, format, and search filtering
- Book details and cover images stored in MongoDB GridFS
- Rental cart management
- Checkout and rental order history
- Rental confirmation emails
- Responsive React interface

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- Axios
- Tailwind CSS
- Lucide React

### Backend

- Node.js
- Express 5
- Prisma
- MongoDB
- MongoDB GridFS
- JWT authentication
- Nodemailer
- Zod

## Project Structure

```text
BookHouse/
├── frontend/
│   ├── actions/          # API action helpers
│   ├── public/           # Static assets
│   ├── service/          # Axios API configuration
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── context/      # Authentication and cart state
│       ├── pages/        # Application routes
│       └── types/        # TypeScript models
└── backend/
    ├── controllers/      # HTTP request handlers
    ├── routes/           # Express routes
    ├── service/          # Business and database logic
    ├── middleware/       # Authentication middleware
    ├── prisma/           # Prisma MongoDB schema
    ├── seed/             # Seed data and script
    ├── config/           # Database and GridFS configuration
    └── utils/            # JWT, password, and email utilities
```

## Prerequisites

- Node.js 20 or later
- npm
- A MongoDB database
- A Gmail account and app password if rental emails will be enabled

## Environment Variables

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=mongodb://localhost:27017/bookhouse
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Keep environment files private. Never commit database credentials, JWT secrets, or email app passwords.

## Installation

Install the frontend and backend dependencies separately:

```bash
cd backend
npm install
npx prisma generate

cd ../frontend
npm install
```

## Running the Application

Start the backend:

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5000` by default.

Start the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## Database Setup

Prisma uses MongoDB through `DATABASE_URL`. Generate the client after changing `backend/prisma/schema.prisma`:

```bash
cd backend
npx prisma generate
npx prisma db push
```

To insert the included sample books:

```bash
cd backend
npm run seed
```

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | API health check |
| GET | `/api/books` | List books |
| GET | `/api/books/:id` | Get a book |
| GET | `/api/books/:id/cover` | Download a stored cover |
| POST | `/api/users/register` | Register |
| POST | `/api/users/login` | Login |
| GET | `/api/users/me` | Get the current user |
| POST | `/api/users/logout` | Logout |
| GET | `/api/cart` | Get the rental cart |
| PUT | `/api/cart` | Save the rental cart |
| GET | `/api/orders` | Get rental orders |
| POST | `/api/orders/checkout` | Create a rental order |

Cart and order endpoints require authentication.

## Available Scripts

### Backend

```bash
npm run dev          # Start with nodemon
npm start            # Start the server
npm run seed         # Seed sample books
npx prisma generate  # Generate the Prisma client
npx prisma db push   # Sync the MongoDB schema
```

### Frontend

```bash
npm run dev      # Start the Vite development server
npm run build    # Type-check and create a production build
npm run lint     # Run ESLint
npm run preview  # Preview the production build
```
