# 🚀 How to Run the Egyptian Lawyers Network Project

## 📋 Prerequisites

Make sure you have these installed:
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

You can check if you have them installed:
```bash
node --version
npm --version
```

## 📦 Step 1: Extract the ZIP File

If you haven't already:
1. Navigate to where you downloaded `egyptian-lawyers-network.zip`
2. Right-click and extract it
3. Open the extracted `my-project` folder

## 🔧 Step 2: Install Dependencies

Open a terminal/command prompt in the project folder and run:

```bash
npm install
```

This may take a few minutes to download and install all packages.

## 🗄️ Step 3: Set Up the Database

```bash
# Push the database schema
npx prisma db push

# (Optional) Seed the database with initial data
npx tsx prisma/seed.ts
```

The seeding will create:
- 5 Governorates (محافظات)
- Cities for each governorate
- Courts (محاكم)
- Admin user (email: `admin@lawyers.com`, password: `admin123`)

## 🚀 Step 4: Start the Development Server

```bash
npm run dev
```

The application will start on **http://localhost:3000**

Open your browser and go to: **http://localhost:3000**

---

## 🌐 Access the Application

### Main Pages:
- **Landing Page**: `http://localhost:3000/`
- **Login**: `http://localhost:3000/login`
- **Register**: `http://localhost:3000/register`
- **Tasks**: `http://localhost:3000/tasks`
- **Lawyers**: `http://localhost:3000/lawyers`
- **Services**: `http://localhost:3000/services`
- **Library**: `http://localhost:3000/library`

### Admin Dashboard:
- **Admin Home**: `http://localhost:3000/admin`
- **Lawyers Management**: `http://localhost:3000/admin/lawyers`
- **Tasks Management**: `http://localhost:3000/admin/tasks`
- **Users Management**: `http://localhost:3000/admin/users`
- **Library Management**: `http://localhost:3000/admin/library`
- **Locations**: `http://localhost:3000/admin/locations`
- **Analytics**: `http://localhost:3000/admin/analytics`
- **Settings**: `http://localhost:3000/admin/settings`

### Default Admin Credentials:
- **Email**: `admin@lawyers.com`
- **Password**: `admin123`

---

## 🛠️ Available Commands

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint

# Database
npx prisma db push       # Push schema to database
npx prisma generate      # Generate Prisma Client
npx prisma migrate dev   # Run migrations
npx prisma migrate reset # Reset database
npx tsx prisma/seed.ts   # Seed database with data
```

---

## 📁 Project Structure

```
my-project/
├── src/
│   ├── app/                    # Next.js pages & API routes
│   │   ├── api/               # Backend API endpoints
│   │   │   ├── auth/          # Authentication (login, register)
│   │   │   ├── tasks/         # Task management
│   │   │   ├── lawyers/       # Lawyer profiles
│   │   │   ├── admin/         # Admin dashboard APIs
│   │   │   └── ...
│   │   ├── admin/             # Admin dashboard pages
│   │   ├── tasks/             # Task pages
│   │   ├── lawyers/           # Lawyer profile pages
│   │   ├── services/          # Services marketplace
│   │   └── library/           # Legal templates library
│   ├── components/            # React components
│   │   └── ui/               # shadcn/ui components
│   ├── hooks/                 # Custom hooks
│   ├── lib/                   # Utilities & configs
│   ├── stores/                # State management (Zustand)
│   └── contexts/              # React contexts
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Database seeding
└── db/                       # Database files
```

---

## 🎯 Key Features

### 1. **User Authentication**
- Lawyer registration with verification
- Secure login with sessions
- Role-based access (Admin, Lawyer, User)

### 2. **Task System**
- Post legal tasks
- Bid on tasks
- Chat within tasks
- Deliver and complete tasks
- Multi-criteria reviews

### 3. **Admin Dashboard**
- Verify lawyers
- Manage users, tasks, services
- Control locations (governorates, cities, courts)
- Manage library content
- View analytics and statistics

### 4. **Service Marketplace**
- Browse legal services
- View service packages

### 5. **Legal Library**
- Access legal templates
- Read legal guides

---

## 🔒 Environment Variables

The project uses a `.env` file for configuration. The default configuration is ready to use:

```env
# Database
DATABASE_URL="file:../db/dev.db"

# Session Secret (change in production)
SESSION_SECRET="your-secret-key-here"
```

---

## 🐛 Troubleshooting

### Issue: 'node' is not recognized
**Solution:** Download and install Node.js from https://nodejs.org/ (choose the LTS version)

### Issue: 'npm' is not recognized
**Solution:** npm comes with Node.js. If Node.js is installed but npm isn't, reinstall Node.js.

### Issue: Port 3000 already in use
**Solution:** Close any application using port 3000, or modify the dev script in `package.json` to use a different port:
```json
"dev": "next dev -p 3001"
```

### Issue: Database errors
**Solution:** Reset the database:
```bash
npx prisma migrate reset
npx tsx prisma/seed.ts
```

### Issue: Module not found errors
**Solution:** Reinstall dependencies:
```bash
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json  # On Mac/Linux
# OR
rmdir /s /q node_modules package-lock.json  # On Windows

# Reinstall
npm install
```

### Issue: TypeScript errors
**Solution:** Generate Prisma Client:
```bash
npx prisma generate
```

---

## 📱 Browser Support

The application works on all modern browsers:
- Chrome (recommended)
- Firefox
- Safari
- Edge

---

## 🎨 RTL Support

The entire application is designed for **Arabic (RTL)** with right-to-left layout automatically.

---

## 🎬 Quick Start (All Commands)

```bash
# 1. Navigate to project folder
cd my-project

# 2. Install dependencies
npm install

# 3. Set up database
npx prisma db push
npx tsx prisma/seed.ts

# 4. Start the server
npm run dev

# 5. Open browser to http://localhost:3000
```

---

## 💡 Tips

- The first time you run `npm install`, it may take 3-5 minutes
- Keep the terminal open while the server is running
- Press `Ctrl + C` to stop the server
- The database is stored in the `db/` folder (SQLite file)
- You can reset everything by deleting the `db/dev.db` file and running `npx prisma db push` again

---

**Ready to start?** Just run:
```bash
npm run dev
```

Then open **http://localhost:3000** in your browser! 🚀
