import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Hash the admin password
  const adminPasswordHash = await hash('admin123', 12)
  console.log('Admin password hash generated')

  // Create Governorates
  const governorates = await Promise.all([
    prisma.governorate.upsert({
      where: { id: 'cairo' },
      update: {},
      create: {
        id: 'cairo',
        nameAr: 'القاهرة',
        nameEn: 'Cairo',
        order: 1,
      },
    }),
    prisma.governorate.upsert({
      where: { id: 'giza' },
      update: {},
      create: {
        id: 'giza',
        nameAr: 'الجيزة',
        nameEn: 'Giza',
        order: 2,
      },
    }),
    prisma.governorate.upsert({
      where: { id: 'alexandria' },
      update: {},
      create: {
        id: 'alexandria',
        nameAr: 'الإسكندرية',
        nameEn: 'Alexandria',
        order: 3,
      },
    }),
    prisma.governorate.upsert({
      where: { id: 'asyut' },
      update: {},
      create: {
        id: 'asyut',
        nameAr: 'أسيوط',
        nameEn: 'Asyut',
        order: 4,
      },
    }),
    prisma.governorate.upsert({
      where: { id: 'mansoura' },
      update: {},
      create: {
        id: 'mansoura',
        nameAr: 'المنصورة',
        nameEn: 'Mansoura',
        order: 5,
      },
    }),
  ])

  console.log(`Created ${governorates.length} governorates`)

  // Create Cities for Cairo
  const cairoCities = await Promise.all([
    prisma.city.upsert({
      where: { id: 'cairo-nasr-city' },
      update: {},
      create: {
        id: 'cairo-nasr-city',
        governorateId: 'cairo',
        nameAr: 'مدينة نصر',
        nameEn: 'Nasr City',
        order: 1,
      },
    }),
    prisma.city.upsert({
      where: { id: 'cairo-maadi' },
      update: {},
      create: {
        id: 'cairo-maadi',
        governorateId: 'cairo',
        nameAr: 'المعادي',
        nameEn: 'Maadi',
        order: 2,
      },
    }),
    prisma.city.upsert({
      where: { id: 'cairo-heliopolis' },
      update: {},
      create: {
        id: 'cairo-heliopolis',
        governorateId: 'cairo',
        nameAr: 'هليوبوليس',
        nameEn: 'Heliopolis',
        order: 3,
      },
    }),
  ])

  // Create Cities for Giza
  const gizaCities = await Promise.all([
    prisma.city.upsert({
      where: { id: 'giza-dokki' },
      update: {},
      create: {
        id: 'giza-dokki',
        governorateId: 'giza',
        nameAr: 'الدقي',
        nameEn: 'Dokki',
        order: 1,
      },
    }),
    prisma.city.upsert({
      where: { id: 'giza-ramses' },
      update: {},
      create: {
        id: 'giza-ramses',
        governorateId: 'giza',
        nameAr: 'رامسيس',
        nameEn: 'Ramses',
        order: 2,
      },
    }),
  ])

  // Create Cities for Alexandria
  const alexCities = await Promise.all([
    prisma.city.upsert({
      where: { id: 'alex-smouha' },
      update: {},
      create: {
        id: 'alex-smouha',
        governorateId: 'alexandria',
        nameAr: 'سموحة',
        nameEn: 'Smouha',
        order: 1,
      },
    }),
  ])

  // Create Cities for Asyut
  const asyutCities = await Promise.all([
    prisma.city.upsert({
      where: { id: 'asyut-center' },
      update: {},
      create: {
        id: 'asyut-center',
        governorateId: 'asyut',
        nameAr: 'أسيوط المحافظة',
        nameEn: 'Asyut Center',
        order: 1,
      },
    }),
  ])

  // Create Cities for Mansoura
  const mansouraCities = await Promise.all([
    prisma.city.upsert({
      where: { id: 'mansoura-center' },
      update: {},
      create: {
        id: 'mansoura-center',
        governorateId: 'mansoura',
        nameAr: 'المنصورة المحافظة',
        nameEn: 'Mansoura Center',
        order: 1,
      },
    }),
  ])

  console.log(`Created cities`)

  // Create Courts for Cairo
  await Promise.all([
    prisma.court.upsert({
      where: { id: 'cairo-north-primary' },
      update: {},
      create: {
        id: 'cairo-north-primary',
        cityId: 'cairo-nasr-city',
        nameAr: 'المحكمة الابتدائية شمال القاهرة',
        nameEn: 'Cairo North Primary Court',
        courtType: 'primary',
      },
    }),
    prisma.court.upsert({
      where: { id: 'cairo-south-primary' },
      update: {},
      create: {
        id: 'cairo-south-primary',
        cityId: 'cairo-maadi',
        nameAr: 'المحكمة الابتدائية جنوب القاهرة',
        nameEn: 'Cairo South Primary Court',
        courtType: 'primary',
      },
    }),
    prisma.court.upsert({
      where: { id: 'cairo-family' },
      update: {},
      create: {
        id: 'cairo-family',
        cityId: 'cairo-nasr-city',
        nameAr: 'محكمة الأسرة',
        nameEn: 'Family Court',
        courtType: 'family',
      },
    }),
  ])

  // Create Courts for Giza
  await Promise.all([
    prisma.court.upsert({
      where: { id: 'giza-primary' },
      update: {},
      create: {
        id: 'giza-primary',
        cityId: 'giza-dokki',
        nameAr: 'المحكمة الابتدائية الجيزة',
        nameEn: 'Giza Primary Court',
        courtType: 'primary',
      },
    }),
  ])

  // Create Courts for Asyut
  await Promise.all([
    prisma.court.upsert({
      where: { id: 'asyut-primary' },
      update: {},
      create: {
        id: 'asyut-primary',
        cityId: 'asyut-center',
        nameAr: 'المحكمة الابتدائية أسيوط',
        nameEn: 'Asyut Primary Court',
        courtType: 'primary',
      },
    }),
  ])

  // Create Courts for Alexandria
  await Promise.all([
    prisma.court.upsert({
      where: { id: 'alex-primary' },
      update: {},
      create: {
        id: 'alex-primary',
        cityId: 'alex-smouha',
        nameAr: 'المحكمة الابتدائية الإسكندرية',
        nameEn: 'Alexandria Primary Court',
        courtType: 'primary',
      },
    }),
  ])

  // Create Courts for Mansoura
  await Promise.all([
    prisma.court.upsert({
      where: { id: 'mansoura-primary' },
      update: {},
      create: {
        id: 'mansoura-primary',
        cityId: 'mansoura-center',
        nameAr: 'المحكمة الابتدائية المنصورة',
        nameEn: 'Mansoura Primary Court',
        courtType: 'primary',
      },
    }),
  ])

  console.log('Created courts')

  // Create sample admin user with hashed password
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@lawyers.com' },
    update: { password: adminPasswordHash },
    create: {
      email: 'admin@lawyers.com',
      password: adminPasswordHash,
      name: 'مدير النظام',
      role: 'admin',
    },
  })

  console.log('Created admin user: admin@lawyers.com / admin123')
  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
