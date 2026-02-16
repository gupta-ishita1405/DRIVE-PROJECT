# DRIVE - Secure File Storage Platform

A full-stack web application for secure file storage and sharing with user authentication, dashboard, and admin panel.

## 🎯 Features

✅ **User Registration** - Create account with email and password  
✅ **User Login** - Secure login with JWT authentication  
✅ **Dashboard** - Personal user dashboard with profile info  
✅ **Admin Panel** - View all users, manage permissions, delete users  
✅ **Logout** - Secure logout with session cleanup  
✅ **Password Hashing** - Bcrypt for secure password storage  
✅ **JWT Authentication** - Token-based authentication  
✅ **Input Validation** - Data validation on all inputs  
✅ **Dark/Light Theme** - Beautiful UI with theme toggle  
✅ **Responsive Design** - Works on all devices  

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install
npm install -D nodemon
```

### 2. Setup Environment Variables
Create a `.env` file in the root directory based on `.env.example`:
```bash
cp .env.example .env
```

Update the following in `.env`:
- `MONGO_URI`: Your MongoDB connection string
- `JWT_SECRET`: A strong secret key for JWT token signing
- `PORT`: Server port (default: 4000)
- `NODE_ENV`: Set to 'development' or 'production'

### 3. Start the Server

**Development Mode** (with hot reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

The server will be running at `http://localhost:4000`

## 📋 API Endpoints

### Authentication Routes
- `GET /user/register` - Register page (form)
- `POST /user/register` - Create new user account
- `GET /user/login` - Login page (form)
- `POST /user/login` - User login (returns JWT token)
- `GET /user/logout` - Logout page (clears token)

### User Routes
- `GET /user/dashboard` - User dashboard (requires auth)
- `GET /user/profile` - Get user profile data (API)

### Admin Routes (requires admin privileges)
- `GET /user/admin` - Admin panel with all users
- `GET /user/admin/users` - Get all users (API)
- `POST /user/admin/make-admin/:userId` - Promote user to admin
- `POST /user/admin/remove-admin/:userId` - Remove admin privileges
- `DELETE /user/admin/users/:userId` - Delete user

### Home
- `GET /` - Home page

## 📁 Project Structure

```
├── app.js                   # Main server file
├── package.json             # Dependencies
├── .env.example            # Environment variables template
├── config/
│   └── db.js              # MongoDB connection
├── models/
│   └── user.models.js     # User database schema
├── routes/
│   └── user.routes.js     # All routes
├── middleware/
│   ├── auth.js            # JWT authentication middleware
│   └── admin.js           # Admin verification middleware
├── views/
│   ├── index.ejs          # Home page
│   ├── login.ejs          # Login form
│   ├── register.ejs       # Registration form
│   ├── dashboard.ejs      # User dashboard
│   ├── admin.ejs          # Admin panel
│   └── logout.ejs         # Logout page
└── public/                # Static files
```

## 🔧 Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ORM
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **dotenv** - Environment variables
- **express-validator** - Input validation
- **ejs** - Template engine
- **nodemon** (dev) - Auto-restart on changes

## 📊 Database Schema

### User Model
```javascript
{
  username: String (unique, 3+ chars),
  email: String (unique, email format),
  password: String (hashed, 5+ chars),
  isAdmin: Boolean (default: false),
  createdAt: Date (default: now)
}
```

## 🔐 Authentication Flow

1. User registers with username, email, and password
2. Password is hashed using bcrypt
3. User logs in with credentials
4. Server verifies password and returns JWT token
5. Client stores token in localStorage
6. Token is sent with each authenticated request
7. Server verifies token and grants access

## 👥 User Roles

### Regular User
- View personal dashboard
- See profile information
- Logout

### Admin User
- Access admin panel
- View all users
- Promote/demote users
- Delete users

## 🧪 Testing the Application

### Test Admin Features
1. Create a first user account
2. Access MongoDB directly and set `isAdmin: true` for that user
3. Login with that account
4. Access `/user/admin` to see admin panel

**Or via API:**
```bash
# After creating the first user, promote them to admin
POST /user/admin/make-admin/{userId}
Headers: Authorization: Bearer {token}
```

### Test Login/Registration
```bash
# Register
POST /user/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "testpass123"
}

# Login
POST /user/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "testpass123"
}
```

## 🛡️ Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | mongodb+srv://user:pass@cluster.mongodb.net/db |
| `JWT_SECRET` | Secret key for JWT | your_secret_key_here |
| `PORT` | Server port | 4000 |
| `NODE_ENV` | Environment mode | development |

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Check your MONGO_URI is correct
- Ensure your IP is whitelisted in MongoDB Atlas
- Check network connectivity

### JWT Token Issues
- Verify JWT_SECRET is set in .env
- Check token format: `Bearer <token>`
- Token must be sent in Authorization header

### Port Already in Use
- Change PORT in .env
- Or kill the process: `netstat -ano | findstr :4000`

### Cannot Access Admin Panel
- Ensure you're logged in (token in localStorage)
- Check if user has `isAdmin: true` in database
- Token must include `isAdmin` field

## 📚 Scripts

- `npm run dev` - Start with nodemon (auto-reload)
- `npm start` - Start production server
- `npm test` - Run tests (not configured)

## 🎨 UI Features

- **Theme Toggle** - Dark/Light mode on login & register pages
- **Responsive Design** - Mobile-friendly layouts
- **Modern Design** - Gradient backgrounds and smooth animations
- **User-Friendly** - Clear navigation and intuitive interface

## 🚀 Future Enhancements

- File upload and storage
- File sharing functionality
- Download history
- User settings/preferences
- Two-factor authentication
- Email verification
- Password reset functionality
- Activity logs
- Rate limiting
- API documentation (Swagger)

## 📝 License

ISC

## 👨‍💻 Author

DRIVE Project Team

---

**Last Updated:** February 16, 2026

