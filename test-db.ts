import { PrismaClient } from '@prisma/client'
import { hash, compare } from 'bcryptjs'

const prisma = new PrismaClient()

async function test() {
  console.log('=== Testing Database ===')

  // Test 1: Find admin user
  console.log('\n1. Finding admin user...')
  const admin = await prisma.user.findUnique({
    where: { email: 'admin@lawyers.com' },
  })
  console.log('Admin found:', admin ? 'YES' : 'NO')
  if (admin) {
    console.log('Admin role:', admin.role)
    console.log('Admin email:', admin.email)
    console.log('Admin password hash:', admin.password.substring(0, 20) + '...')
  }

  // Test 2: Test password verification
  console.log('\n2. Testing password verification...')
  const testPassword = 'admin123'
  if (admin) {
    const isValid = await compare(testPassword, admin.password)
    console.log('Password "admin123" is valid:', isValid)
  }

  // Test 3: Hash a new password
  console.log('\n3. Hashing a test password...')
  const testHash = await hash('test123', 12)
  console.log('Test hash:', testHash.substring(0, 20) + '...')

  // Test 4: Count users
  console.log('\n4. Counting users...')
  const userCount = await prisma.user.count()
  console.log('Total users:', userCount)

  // Test 5: List all users
  console.log('\n5. Listing all users...')
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    }
  })
  users.forEach(u => {
    console.log(`- ${u.email} (${u.name}) - Role: ${u.role}`)
  })

  await prisma.$disconnect()
}

test()
