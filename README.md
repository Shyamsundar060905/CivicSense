# Smart City Issue Reporting System

A full-stack web application for citizens to report city issues (potholes, garbage, broken streetlights, etc.), with automatic routing to relevant government departments and real-time status tracking.

## 🏗️ Project Structure

```
Smart-City/
├── Backend/          # Express.js + TypeScript + MongoDB
│   ├── src/
│   │   ├── controller/      # Business logic
│   │   ├── middleware/      # Auth, error handling
│   │   ├── Routes/          # API routes
│   │   ├── Schemas/         # MongoDB models
│   │   ├── interfaces/      # TypeScript interfaces
│   │   ├── types/           # Express type augmentation
│   │   ├── utils/           # Helper functions
│   │   └── server.ts        # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
│
└── Frontend/         # React + TypeScript + Vite + Tailwind CSS
    ├── src/
    │   ├── pages/       # Login, Signup, Dashboard, CreateIssue, IssueDetail
    │   ├── components/  # Reusable UI components
    │   ├── api/         # API client (axios)
    │   ├── context/     # Auth context
    │   ├── types/       # Shared TypeScript types
    │   └── main.tsx     # Entry point
    ├── package.json
    ├── vite.config.ts
    └── .env
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16+)
- npm or yarn
- MongoDB (Atlas or local)

### Backend Setup

1. Navigate to the Backend folder:

```bash
cd Backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):

```
PORT=5000
JWT_SECRET=your_secret_key_here
DB_user=your_mongodb_username
DB_password=your_mongodb_password
```

4. Start the dev server:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the Frontend folder:

```bash
cd Frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file:

```
VITE_API_URL=http://localhost:5000
```

4. Start the dev server:

```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is in use)

## 📋 Features

### ✅ Authentication

- User signup and login
- JWT token-based authentication
- Secure password hashing (bcryptjs)

### 📍 Issue Reporting

- Create new issues with title, description, location
- Select issue category (pothole, garbage, streetlight, water leak, etc.)
- Set priority level (low, medium, high)
- Upload images (ready for integration)

### 📊 Dashboard

- View all reported issues
- Filter by status (open, in-progress, closed)
- Real-time statistics (total, open, in-progress, resolved)
- Search and sort capabilities

### 🔍 Issue Tracking

- View detailed issue information
- Track status updates
- See reporter information
- View attached images

## 🛠️ Tech Stack

### Backend

- **Framework**: Express.js (v5.x)
- **Language**: TypeScript
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **API Testing**: Ready for Postman/Thunder Client

### Frontend

- **Framework**: React (v19.x)
- **Language**: TypeScript
- **Routing**: React Router v6
- **HTTP Client**: axios
- **Styling**: Tailwind CSS
- **Build Tool**: Vite

## 📡 API Endpoints

### Auth Routes

- `POST /auth/signup` - Register a new user
- `POST /auth/login` - Login user

### Issue Routes

- `GET /issues` - List all issues (with optional filters)
- `POST /issues/add` - Create a new issue (protected)
- `GET /issues/:id` - Get specific issue details

## 🔐 Protected Routes

The following frontend routes require authentication:

- `/dashboard` - Main dashboard with issue listings
- `/create-issue` - Create new issue
- `/issue/:id` - View issue details

## 💾 Database Schema

### User Model

```typescript
{
  name: string,
  email: string (unique),
  password: string (hashed),
  role: "citizen" | "admin",
  timestamps: true
}
```

### Issue Model

```typescript
{
  title: string,
  description: string,
  location: string,
  status: "open" | "in-progress" | "closed",
  priority: "low" | "medium" | "high",
  category: string,
  images: string[],
  reportedBy: ObjectId (ref: User),
  timestamps: true
}
```

## 🚀 Next Steps / Future Features

1. **AI Image Classification**
   - Train a CNN/ResNet model to classify issue images
   - Automatic category detection from uploaded photos

2. **Automatic Department Routing**
   - Route issues to relevant departments based on category
   - Department-specific dashboards

3. **Firebase Integration**
   - Real-time notifications to authorities
   - Cloud image storage
   - Real-time status updates

4. **Analytics Dashboard**
   - Issue resolution metrics
   - Department performance tracking
   - Heatmaps of city issues

5. **Mobile App**
   - React Native or Flutter mobile client

## 📝 Environment Variables

### Backend (.env)

```
PORT=5000
JWT_SECRET=your_secret_key
DB_user=mongodb_username
DB_password=mongodb_password
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:5000
```

## 🧪 Testing

### Manual Testing

1. Sign up as a new user
2. Login with credentials
3. Create an issue with details
4. View dashboard with all issues
5. Click on an issue to see details
6. Filter issues by status

### API Testing (Postman)

```
POST http://localhost:5000/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

POST http://localhost:5000/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}

GET http://localhost:5000/issues
Headers: Authorization: Bearer <token>

POST http://localhost:5000/issues/add
Headers: Authorization: Bearer <token>
{
  "title": "Large Pothole",
  "description": "Deep hole on Main Street",
  "location": "Main Street, Downtown",
  "category": "pothole",
  "priority": "high"
}
```

## 📧 Contact & Support

For questions or issues, please create a GitHub issue or contact the development team.

---

**Built with ❤️ for Smart Cities**
