# 🔧 Fix for Login Issue (401 Error)

## The Problem
You're getting a 401 error because the admin user in the database has a different email than what you're trying to login with.

## Quick Fix

Just run this command in your project folder:

```cmd
npx tsx prisma/seed.ts
```

This will create/update the admin user with the correct credentials.

## Then Login With:
- **Email**: `admin@lawyers.com`
- **Password**: `admin123`

## Still Not Working?

Try resetting the database completely:

```cmd
# 1. Reset database
npx prisma migrate reset

# 2. Seed with correct data
npx tsx prisma/seed.ts

# 3. Start server
npm run dev
```

## Check the Admin User

To verify the admin user was created correctly, you can check the database:

```cmd
npx prisma studio
```

Then navigate to the `User` table and look for the admin user.

---

**Updated ZIP Available:** Download the latest `egyptian-lawyers-network.zip` from this folder, which has all fixes applied.
