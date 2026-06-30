# 🚀 Prodigy Social — PRODIGY_FSD_05

> Full-Stack Social Media Platform | Prodigy InfoTech Internship — Task 05

![MERN Stack](https://img.shields.io/badge/Stack-MERN-green) ![JWT](https://img.shields.io/badge/Auth-JWT-blue) ![TailwindCSS](https://img.shields.io/badge/UI-TailwindCSS-06B6D4) ![Vite](https://img.shields.io/badge/Build-Vite-646CFF)

---

## 📸 Features

### User Features
- ✅ Register / Login with JWT Authentication
- ✅ Protected Routes
- ✅ Home Feed (posts from followed users)
- ✅ Create / Edit / Delete Posts (with Image URL)
- ✅ Like / Unlike Posts (with animation)
- ✅ Comment on Posts / Delete Own Comments
- ✅ User Profile Page
- ✅ Edit Profile (name, bio, profile image URL)
- ✅ Follow / Unfollow Users
- ✅ View Followers & Following
- ✅ Search Users
- ✅ Notifications (likes, comments, follows)
- ✅ Responsive Design (mobile-friendly)

### Admin Features
- ✅ Admin Login
- ✅ Dashboard with Platform Statistics
- ✅ View & Delete All Users
- ✅ View & Delete All Posts

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas |
| Auth | JWT + bcryptjs |
| Routing | React Router v6 |
| HTTP Client | Axios |

---

## 📁 Project Structure

```
PRODIGY_FSD_05/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth + error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routes
│   ├── utils/           # JWT generator
│   ├── server.js        # Entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # Auth context
│   │   ├── pages/       # Page components
│   │   └── utils/       # API + helpers
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── PRODIGY_FSD_05_Postman_Collection.json
├── render.yaml
├── package.json
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & Install

```bash
# Install all dependencies at once
npm run install:all
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/prodigy_social
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

### 3. Configure Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Create Admin User

In MongoDB Atlas, manually insert into the `users` collection:
```json
{
  "name": "Admin",
  "email": "admin@prodigy.com",
  "password": "$2a$12$...",
  "isAdmin": true,
  "isActive": true
}
```

Or use the seed script below:

```bash
cd backend
node -e "
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const User = require('./models/User');
  const exists = await User.findOne({ email: 'admin@prodigy.com' });
  if (!exists) {
    await User.create({ name: 'Admin', email: 'admin@prodigy.com', password: 'Admin@123', isAdmin: true });
    console.log('Admin created: admin@prodigy.com / Admin@123');
  } else { console.log('Admin already exists'); }
  process.exit(0);
});
"
```

### 5. Run Development Servers

```bash
# From root — starts both backend and frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Admin Panel: http://localhost:5173/admin

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/posts/feed | Home feed |
| GET | /api/posts | All posts |
| POST | /api/posts | Create post |
| PUT | /api/posts/:id | Update post |
| DELETE | /api/posts/:id | Delete post |
| PUT | /api/posts/:id/like | Like/Unlike |
| POST | /api/posts/:id/comments | Add comment |
| DELETE | /api/posts/:postId/comments/:commentId | Delete comment |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/search?q= | Search users |
| GET | /api/users/suggestions | Suggested users |
| GET | /api/users/:id | Get profile |
| PUT | /api/users/profile | Update profile |
| PUT | /api/users/:id/follow | Follow/Unfollow |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notifications | Get notifications |
| PUT | /api/notifications/read | Mark all read |
| DELETE | /api/notifications/:id | Delete notification |

### Admin (requires admin JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/stats | Platform stats |
| GET | /api/admin/users | All users |
| DELETE | /api/admin/users/:id | Delete user |
| GET | /api/admin/posts | All posts |
| DELETE | /api/admin/posts/:id | Delete post |

---

## 🚀 Deployment

### Backend → Render.com
1. Push to GitHub
2. New Web Service → connect repo
3. Root Dir: `backend`, Build: `npm install`, Start: `npm start`
4. Add environment variables

### Frontend → Vercel
1. Import repo on Vercel
2. Root Dir: `frontend`
3. Build: `npm run build`, Output: `dist`
4. Add `VITE_API_URL=https://your-backend.onrender.com/api`

Or use the included `render.yaml` for full deployment on Render.

---

## 📮 Postman Collection

Import `PRODIGY_FSD_05_Postman_Collection.json` into Postman.

Set collection variable `baseUrl` to `http://localhost:5000/api`.

---

## 👨‍💻 Author

**Prodigy InfoTech Internship — Task 05**  
Full Stack Development Intern

---

## 📄 License

MIT License — Free to use for educational purposes.
