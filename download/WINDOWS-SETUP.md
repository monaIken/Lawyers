# 🚀 Quick Start Guide - Windows

## Step 1: Check if Node.js is installed

Open Command Prompt and run:
```cmd
node --version
```

If you see an error, download and install Node.js from: https://nodejs.org/ (choose the LTS version)

## Step 2: Extract and Run

### Option A: Automatic Setup (Recommended)

1. Extract the ZIP file
2. Open the `my-project` folder
3. Double-click `start-windows.bat`
4. Wait for everything to install
5. Open your browser to http://localhost:3000

### Option B: Manual Setup

1. Extract the ZIP file
2. Open Command Prompt in the `my-project` folder
3. Run these commands one by one:

```cmd
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

## 🌐 Access the Application

### Main Pages:
- **Home**: http://localhost:3000/
- **Login**: http://localhost:3000/login
- **Register**: http://localhost:3000/register
- **Tasks**: http://localhost:3000/tasks
- **Admin**: http://localhost:3000/admin

### Admin Login:
- **Email**: admin@lawyers.com
- **Password**: admin123

## 🛠️ Common Commands

```cmd
npm run dev              # Start server
npx prisma db push       # Setup database
npx tsx prisma/seed.ts   # Add sample data
```

## ❓ Troubleshooting

**"node is not recognized"**
→ Install Node.js from https://nodejs.org/

**"npm is not recognized"**
→ Restart your computer after installing Node.js

**Port 3000 already in use**
→ Close other programs using port 3000

**Database errors**
→ Delete the `db/dev.db` file and run:
```cmd
npx prisma db push
npx tsx prisma/seed.ts
```

## 📚 Full Documentation

See `SETUP.md` for complete documentation.

---

**Need Help?** Check the full SETUP.md file in this folder.
