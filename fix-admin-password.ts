import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function fixAdminPassword() {
  console.log('Fixing admin password...')

  // Hash the correct password
  const hashedPassword = await hash('admin123', 12)
  console.log('New hash:', hashedPassword)

  // Update admin password
  await prisma.user.update({
    where: { email: 'admin@lawyers.com' },
    data: { password: hashedPassword }
  })

  console.log('Admin password fixed!')

  // Verify the fix
  const admin = await prisma.user.findUnique({
    where: { email: 'admin@lawyers.com' }
  })

  const { compare } = await import('bcryptjs')
  const isValid = await compare('admin123', admin!.password)
  console.log('Password verification:', isValid ? 'SUCCESS' : 'FAILED')

  await prisma.$disconnect()
}

fixAdminPassword()
