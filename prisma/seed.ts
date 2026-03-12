import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting comprehensive seed...')

  // Hash the admin password
  const adminPasswordHash = await hash('admin123', 12)
  console.log('Admin password hash generated')

  // ============ CREATE ADMIN USER ============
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
  console.log('Admin user created:', adminUser.email)

  // ============ CREATE GOVERNORATES ============
  const governorates = await Promise.all([
    prisma.governorate.upsert({
      where: { id: 'cairo' },
      update: {},
      create: { id: 'cairo', nameAr: 'القاهرة', nameEn: 'Cairo', order: 1 },
    }),
    prisma.governorate.upsert({
      where: { id: 'giza' },
      update: {},
      create: { id: 'giza', nameAr: 'الجيزة', nameEn: 'Giza', order: 2 },
    }),
    prisma.governorate.upsert({
      where: { id: 'alexandria' },
      update: {},
      create: { id: 'alexandria', nameAr: 'الإسكندرية', nameEn: 'Alexandria', order: 3 },
    }),
    prisma.governorate.upsert({
      where: { id: 'asyut' },
      update: {},
      create: { id: 'asyut', nameAr: 'أسيوط', nameEn: 'Asyut', order: 4 },
    }),
    prisma.governorate.upsert({
      where: { id: 'mansoura' },
      update: {},
      create: { id: 'mansoura', nameAr: 'المنصورة', nameEn: 'Mansoura', order: 5 },
    }),
  ])
  console.log(`Created ${governorates.length} governorates`)

  // ============ CREATE CITIES ============
  const cities = await Promise.all([
    // Cairo
    prisma.city.upsert({ where: { id: 'cairo-nasr-city' }, update: {}, create: { id: 'cairo-nasr-city', governorateId: 'cairo', nameAr: 'مدينة نصر', nameEn: 'Nasr City', order: 1 } }),
    prisma.city.upsert({ where: { id: 'cairo-maadi' }, update: {}, create: { id: 'cairo-maadi', governorateId: 'cairo', nameAr: 'المعادي', nameEn: 'Maadi', order: 2 } }),
    prisma.city.upsert({ where: { id: 'cairo-heliopolis' }, update: {}, create: { id: 'cairo-heliopolis', governorateId: 'cairo', nameAr: 'هليوبوليس', nameEn: 'Heliopolis', order: 3 } }),
    // Giza
    prisma.city.upsert({ where: { id: 'giza-dokki' }, update: {}, create: { id: 'giza-dokki', governorateId: 'giza', nameAr: 'الدقي', nameEn: 'Dokki', order: 1 } }),
    prisma.city.upsert({ where: { id: 'giza-ramses' }, update: {}, create: { id: 'giza-ramses', governorateId: 'giza', nameAr: 'رامسيس', nameEn: 'Ramses', order: 2 } }),
    // Alexandria
    prisma.city.upsert({ where: { id: 'alex-smouha' }, update: {}, create: { id: 'alex-smouha', governorateId: 'alexandria', nameAr: 'سموحة', nameEn: 'Smouha', order: 1 } }),
    // Asyut
    prisma.city.upsert({ where: { id: 'asyut-center' }, update: {}, create: { id: 'asyut-center', governorateId: 'asyut', nameAr: 'أسيوط المحافظة', nameEn: 'Asyut Center', order: 1 } }),
    // Mansoura
    prisma.city.upsert({ where: { id: 'mansoura-center' }, update: {}, create: { id: 'mansoura-center', governorateId: 'mansoura', nameAr: 'المنصورة المحافظة', nameEn: 'Mansoura Center', order: 1 } }),
  ])
  console.log('Created cities')

  // ============ CREATE COURTS ============
  const courts = await Promise.all([
    // Cairo
    prisma.court.upsert({ where: { id: 'cairo-north-primary' }, update: {}, create: { id: 'cairo-north-primary', cityId: 'cairo-nasr-city', nameAr: 'المحكمة الابتدائية شمال القاهرة', nameEn: 'Cairo North Primary Court', courtType: 'primary' } }),
    prisma.court.upsert({ where: { id: 'cairo-south-primary' }, update: {}, create: { id: 'cairo-south-primary', cityId: 'cairo-maadi', nameAr: 'المحكمة الابتدائية جنوب القاهرة', nameEn: 'Cairo South Primary Court', courtType: 'primary' } }),
    prisma.court.upsert({ where: { id: 'cairo-family' }, update: {}, create: { id: 'cairo-family', cityId: 'cairo-nasr-city', nameAr: 'محكمة الأسرة', nameEn: 'Family Court', courtType: 'family' } }),
    // Giza
    prisma.court.upsert({ where: { id: 'giza-primary' }, update: {}, create: { id: 'giza-primary', cityId: 'giza-dokki', nameAr: 'المحكمة الابتدائية الجيزة', nameEn: 'Giza Primary Court', courtType: 'primary' } }),
    // Asyut
    prisma.court.upsert({ where: { id: 'asyut-primary' }, update: {}, create: { id: 'asyut-primary', cityId: 'asyut-center', nameAr: 'المحكمة الابتدائية أسيوط', nameEn: 'Asyut Primary Court', courtType: 'primary' } }),
    // Alexandria
    prisma.court.upsert({ where: { id: 'alex-primary' }, update: {}, create: { id: 'alex-primary', cityId: 'alex-smouha', nameAr: 'المحكمة الابتدائية الإسكندرية', nameEn: 'Alexandria Primary Court', courtType: 'primary' } }),
    // Mansoura
    prisma.court.upsert({ where: { id: 'mansoura-primary' }, update: {}, create: { id: 'mansoura-primary', cityId: 'mansoura-center', nameAr: 'المحكمة الابتدائية المنصورة', nameEn: 'Mansoura Primary Court', courtType: 'primary' } }),
  ])
  console.log('Created courts')

  // ============ CREATE DUMMY LAWYERS ============
  const lawyerPasswords = await Promise.all([
    hash('password123', 12),
    hash('lawyer123', 12),
    hash('pass123', 12),
    hash('test123', 12),
    hash('demo123', 12),
    hash('user123', 12),
    hash('hello123', 12),
    hash('test456', 12),
  ])

  const lawyersData = [
    {
      email: 'ahmed.mohamed@lawyers.com',
      name: 'أحمد محمد أحمد',
      phone: '+20 100 123 4567',
      syndicateCardNumber: '100001',
      professionalTitle: 'محامي أمام محكمة النقض',
      specialization: 'جنائي',
      whatsappNumber: '+20 100 123 4567',
      password: lawyerPasswords[0],
      isVerified: true,
      tasksCompleted: 45,
      averageRating: 4.8,
    },
    {
      email: 'fatma.ali@lawyers.com',
      name: 'فاطمة علي عبدالله',
      phone: '+20 111 234 5678',
      syndicateCardNumber: '100002',
      professionalTitle: 'مستشار',
      specialization: 'قضايا أسرة',
      whatsappNumber: '+20 111 234 5678',
      password: lawyerPasswords[1],
      isVerified: true,
      tasksCompleted: 32,
      averageRating: 4.5,
    },
    {
      email: 'mohamed.hassan@lawyers.com',
      name: 'محمد حسن مصطفى',
      phone: '+20 122 345 6789',
      syndicateCardNumber: '100003',
      professionalTitle: 'محامي',
      specialization: 'تجاري',
      whatsappNumber: '+20 122 345 6789',
      password: lawyerPasswords[2],
      isVerified: true,
      tasksCompleted: 28,
      averageRating: 4.2,
    },
    {
      email: 'sara.ahmed@lawyers.com',
      name: 'سارة أحمد علي',
      phone: '+20 101 456 7890',
      syndicateCardNumber: '100004',
      professionalTitle: 'محامية',
      specialization: 'عمالي',
      whatsappNumber: '+20 101 456 7890',
      password: lawyerPasswords[3],
      isVerified: false, // Pending verification
      tasksCompleted: 0,
      averageRating: 0,
    },
    {
      email: 'khaled.ahmed@lawyers.com',
      name: 'خالد أحمد محمود',
      phone: '+20 112 567 8901',
      syndicateCardNumber: '100005',
      professionalTitle: 'محامي',
      specialization: 'مدني',
      whatsappNumber: '+20 112 567 8901',
      password: lawyerPasswords[4],
      isVerified: false, // Pending verification
      tasksCompleted: 0,
      averageRating: 0,
    },
    {
      email: 'nour.hassan@lawyers.com',
      name: 'نور حسن محمد',
      phone: '+20 120 678 9012',
      syndicateCardNumber: '100006',
      professionalTitle: 'مستشار',
      specialization: 'إداري',
      whatsappNumber: '+20 120 678 9012',
      password: lawyerPasswords[5],
      isVerified: true,
      tasksCompleted: 67,
      averageRating: 4.9,
    },
    {
      email: 'youssef.ali@lawyers.com',
      name: 'يوسف علي حسن',
      phone: '+20 115 789 0123',
      syndicateCardNumber: '100007',
      professionalTitle: 'محامي',
      specialization: 'ضريبي',
      whatsappNumber: '+20 115 789 0123',
      password: lawyerPasswords[6],
      isVerified: false, // Pending verification
      tasksCompleted: 0,
      averageRating: 0,
    },
    {
      email: 'amira.mohamed@lawyers.com',
      name: 'أميرة محمد السيد',
      phone: '+20 106 890 1234',
      syndicateCardNumber: '100008',
      professionalTitle: 'محامية',
      specialization: 'أحوال شخصية',
      whatsappNumber: '+20 106 890 1234',
      password: lawyerPasswords[7],
      isVerified: false, // Pending verification
      tasksCompleted: 0,
      averageRating: 0,
    },
  ]

  const createdLawyers = []
  for (const lawyer of lawyersData) {
    const user = await prisma.user.upsert({
      where: { email: lawyer.email },
      update: {},
      create: {
        email: lawyer.email,
        password: lawyer.password,
        name: lawyer.name,
        phone: lawyer.phone,
        role: 'lawyer',
        lawyer: {
          create: {
            syndicateCardNumber: lawyer.syndicateCardNumber,
            professionalTitle: lawyer.professionalTitle,
            specialization: lawyer.specialization,
            whatsappNumber: lawyer.whatsappNumber,
            verificationStatus: lawyer.isVerified ? 'approved' : 'pending',
            isVerified: lawyer.isVerified,
            availableCities: JSON.stringify(['cairo-nasr-city', 'cairo-maadi']),
            availableCourts: JSON.stringify(['cairo-north-primary', 'cairo-south-primary']),
            tasksCompleted: lawyer.tasksCompleted,
            averageRating: lawyer.averageRating,
            totalReviews: Math.floor(lawyer.tasksCompleted / 3),
            completionRate: 90 + Math.random() * 10,
            onTimeDeliveryRate: 85 + Math.random() * 15,
          }
        }
      },
      include: {
        lawyer: true
      }
    })
    createdLawyers.push(user)
    console.log(`Created lawyer: ${lawyer.name} (${lawyer.verificationStatus})`)
  }

  // ============ CREATE DUMMY TASKS ============
  const taskStatuses = ['open', 'in_progress', 'completed', 'cancelled']
  const taskTypes = ['submit_memo', 'extract_certificate', 'follow_announcement', 'file_case', 'copy_file', 'receive_judgment']
  
  const tasks = []
  for (let i = 1; i <= 10; i++) {
    const task = await prisma.task.create({
      data: {
        title: `مهمة تجريبية رقم ${i}`,
        description: `وصف تفصيلي للمهمة التجريبية رقم ${i}. تتطلب المهام متابعة دقيقة للإجراءات القانونية في المحكمة المحددة.`,
        governorateId: 'cairo',
        cityId: 'cairo-nasr-city',
        courtId: 'cairo-north-primary',
        taskType: taskTypes[i % taskTypes.length],
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isUrgent: i % 3 === 0,
        budget: i % 2 === 0 ? `${500 + i * 100} ج.م` : 'مفتوح للتفاوض',
        currency: 'EGP',
        deliveryMethod: 'PDF مصور + إيصال',
        status: taskStatuses[i % taskStatuses.length],
        ownerId: adminUser.id,
      },
    })
    tasks.push(task)
    console.log(`Created task: ${task.title} (${task.status})`)
  }

  // ============ CREATE DUMMY BIDS ============
  for (const task of tasks) {
    if (task.status === 'open' || task.status === 'in_progress') {
      for (const lawyerUser of createdLawyers.slice(0, 4)) {
        if (lawyerUser.lawyer && lawyerUser.lawyer.isVerified) {
          const price = 300 + Math.floor(Math.random() * 700)
          await prisma.bid.create({
            data: {
              taskId: task.id,
              lawyerId: lawyerUser.lawyer.id,
              price,
              currency: 'EGP',
              notes: `أستطيع إنجاز هذه المهمة خلال 3 أيام عمل بمهنية عالية.`,
              deliveryTime: 'ضمن 3 أيام',
              status: 'pending',
            },
          })
        }
      }
    }
  }
  console.log('Created bids for tasks')

  // ============ CREATE DUMMY REVIEWS ============
  const verifiedLawyers = createdLawyers.filter(u => u.lawyer && u.lawyer.isVerified)
  for (const lawyer of verifiedLawyers) {
    const reviewCount = Math.floor(Math.random() * 10) + 1
    for (let i = 0; i < reviewCount; i++) {
      await prisma.review.create({
        data: {
          taskId: tasks[i % tasks.length].id,
          reviewerId: adminUser.id,
          lawyerId: lawyer.lawyer!.id,
          rating: 3 + Math.random() * 2,
          complianceRating: 3 + Math.random() * 2,
          speedRating: 3 + Math.random() * 2,
          accuracyRating: 3 + Math.random() * 2,
          comment: 'أداء ممتاز، التزام بالمواعد ونتيجة مرضية',
          isPublic: true,
        },
      })
    }
  }
  console.log('Created reviews')

  // ============ CREATE SERVICE PACKAGES ============
  const servicePackages = [
    {
      title: 'إيداع مذكرات',
      titleAr: 'إيداع مذكرات',
      description: 'خدمة إيداع المذكرات في المحاكم بسرعة ومهنية',
      descriptionAr: 'خدمة إيداع المذكرات في المحاكم بسرعة ومهنية',
      basePrice: 300,
      taskType: 'submit_memo',
      icon: '📝',
      order: 1,
    },
    {
      title: 'استخراج شهادات',
      titleAr: 'استخراج شهادات',
      description: 'استخراج الشهادات والمستندات من المحاكم',
      descriptionAr: 'استخراج الشهادات والمستندات من المحاكم',
      basePrice: 200,
      taskType: 'extract_certificate',
      icon: '📄',
      order: 2,
    },
    {
      title: 'متابعة الإعلانات',
      titleAr: 'متابعة الإعلانات',
      description: 'متابعة إعلانات القضايا وإبلاغك بالمستجدات',
      descriptionAr: 'متابعة إعلانات القضايا وإبلاغك بالمستجدات',
      basePrice: 400,
      taskType: 'follow_announcement',
      icon: '📋',
      order: 3,
    },
    {
      title: 'قيد دعاوى',
      titleAr: 'قيد دعاوى',
      description: 'قيـد الدعاوى وتقديم المستندات المطلوبة',
      descriptionAr: 'قيـد الدعاوى وتقديم المستندات المطلوبة',
      basePrice: 500,
      taskType: 'file_case',
      icon: '⚖️',
      order: 4,
    },
    {
      title: 'تصوير ملفات',
      titleAr: 'تصوير ملفات',
      description: 'تصوير ملفات القضايا والنطق والمذكرات',
      descriptionAr: 'تصوير ملفات القضايا والنطق والمذكرات',
      basePrice: 150,
      taskType: 'copy_file',
      icon: '📁',
      order: 5,
    },
  ]

  for (const pkg of servicePackages) {
    await prisma.servicePackage.upsert({
      where: { id: `pkg-${pkg.order}` },
      update: {},
      create: pkg,
    })
  }
  console.log('Created service packages')

  // ============ CREATE DUMMY SERVICES FOR LAWYERS ============
  for (const lawyer of verifiedLawyers.slice(0, 4)) {
    await prisma.service.create({
      data: {
        lawyerId: lawyer.lawyer!.id,
        title: `خدمة قانونية شاملة من ${lawyer.name}`,
        description: 'أقدم خدمات قانونية متكاملة في جميع المجالات القانونية مع خبرة واسعة.',
        priceFrom: 300,
        priceTo: 1000,
        cities: JSON.stringify(['cairo-nasr-city', 'cairo-maadi']),
        courts: JSON.stringify(['cairo-north-primary', 'cairo-south-primary']),
        isActive: true,
      },
    })
  }
  console.log('Created services for lawyers')

  // ============ CREATE BADGES ============
  const badges = [
    {
      id: 'badge-1',
      name: 'محامي متميز',
      nameAr: 'محامي متميز',
      description: 'محامي حصل على تقييم 4.5+ وأكمل 20+ مهمة',
      descriptionAr: 'محامي حصل على تقييم 4.5+ وأكمل 20+ مهمة',
      icon: '⭐',
      color: '#FFD700',
      criteria: JSON.stringify({ minRating: 4.5, minTasks: 20 }),
      order: 1,
    },
    {
      id: 'badge-2',
      name: 'سريع الاستجابة',
      nameAr: 'سريع الاستجابة',
      description: 'يستجيب للطلبات خلال ساعة',
      descriptionAr: 'يستجيب للطلبات خلال ساعة',
      icon: '⚡',
      color: '#00BFFF',
      criteria: JSON.stringify({ responseTime: 'fast' }),
      order: 2,
    },
    {
      id: 'badge-3',
      name: 'موثق في الصعيد',
      nameAr: 'موثق في الصعيد',
      description: 'محامي يعمل في محاكم صعيد مصر',
      descriptionAr: 'محامي يعمل في محاكم صعيد مصر',
      icon: '🏆',
      color: '#32CD32',
      criteria: JSON.stringify({ regions: ['asyut', 'mansoura'] }),
      order: 3,
    },
    {
      id: 'badge-4',
      name: 'خبرة 50+ مهمة',
      nameAr: 'خبرة 50+ مهمة',
      description: 'أكمل أكثر من 50 مهمة بنجاح',
      descriptionAr: 'أكمل أكثر من 50 مهمة بنجاح',
      icon: '🎯',
      color: '#FF6347',
      criteria: JSON.stringify({ minTasks: 50 }),
      order: 4,
    },
  ]

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { id: badge.id },
      update: {},
      create: badge,
    })
  }
  console.log('Created badges')

  // ============ CREATE DUMMY LEGAL TEMPLATES ============
  const templates = [
    {
      id: 'template-1',
      title: 'وكالة عامة',
      titleAr: 'وكالة عامة',
      description: 'نموذج وكالة عامة لتمثيل الموكلين أمام المحاكم',
      descriptionAr: 'نموذج وكالة عامة لتمثيل الموكلين أمام المحاكم',
      content: '# نموذج وكالة عامة\n\n**الموكّل:** الاسم الكامل، رقم القيد، المحكمة المختصة.\n\n**الموكل:** الاسم الكامل، الرقم القومي، العنوان.\n\n**نص الوكالة:**\nأنا الموقع أدناه، أفوض السيد/ة[اسم الموكل] في أن يمثلني أمام جميع المحاكم والجهات القضائية والإدارية المختصة في...\n\n**التوقيع:**\nالموكل\n\nالموكّل',
      category: 'power_of_attorney',
      downloads: 150,
    },
    {
      id: 'template-2',
      title: 'إعلان دعوى مدنية',
      titleAr: 'إعلان دعوى مدنية',
      description: 'نموذج إعلان دعوى مدنية',
      descriptionAr: 'نموذج إعلان دعوى مدنية',
      content: '# إعلان دعوى\n\n**المدعي:** [الاسم]\n**المدعى عليه:** [الاسم]\n**موضوع الدعوى:**\nأن المدعي يرفع هذه الدعوى ضد المدعى عليه للمطالبة ب...\n\n**الطلبات:**\n1. [الطلب الأول]\n2. [الطلب الثاني]\n\n**التوقيع:**\nالمحامي',
      category: 'notice',
      downloads: 89,
    },
    {
      id: 'template-3',
      title: 'لائحة اعتراضية',
      titleAr: 'لائحة اعتراضية',
      description: 'نموذج لائحة اعتراضية على حكم',
      descriptionAr: 'نموذج لائحة اعتراضية على حكم',
      content: '# لائحة اعتراضية\n\n**المستأنف:**\n**ضد:**\n**ضد الحكم الصادر في الدعوى رقم:**\n**القاضي بتاريخ:**\n\n**الأسباب:**\n1. [السبب الأول]\n2. [السبب الثاني]\n\n**الطلبات:**\n1. إلغاء الحكم المستأنف\n2. القضاء ب...\n\n**التوقيع:**\nالمحامي',
      category: 'appeal',
      downloads: 65,
    },
  ]

  for (const template of templates) {
    await prisma.legalTemplate.upsert({
      where: { id: template.id },
      update: {},
      create: template,
    })
  }
  console.log('Created legal templates')

  // ============ CREATE DUMMY LEGAL GUIDES ============
  const guides = [
    {
      id: 'guide-1',
      title: 'دليل المستخدم الجديد',
      titleAr: 'دليل المستخدم الجديد',
      content: 'مرحباً بك في شبكة المحامين المصريين. هذا الدليل سيساعدك على البدء في استخدام المنصة...',
      contentAr: 'مرحباً بك في شبكة المحامين المصريين. هذا الدليل سيساعدك على البدء في استخدام المنصة...',
      category: 'procedures',
      views: 234,
      isPublished: true,
    },
    {
      id: 'guide-2',
      title: 'كيفية نشر مهمة جديدة',
      titleAr: 'كيفية نشر مهمة جديدة',
      content: 'لنشر مهمة جديدة، اتبع الخطوات التالية...\n\n1. سجل دخولك\n2. اضغط على "إنشاء مهمة جديدة"\n3. املأ البيانات المطلوبة\n4. انشر المهمة',
      contentAr: 'لنشر مهمة جديدة، اتبع الخطوات التالية...\n\n1. سجل دخولك\n2. اضغط على "إنشاء مهمة جديدة"\n3. املأ البيانات المطلوبة\n4. انشر المهمة',
      category: 'procedures',
      views: 456,
      isPublished: true,
    },
    {
      id: 'guide-3',
      title: 'إجراءات المحكمة الابتدائية',
      titleAr: 'إجراءات المحكمة الابتدائية',
      content: 'المحكمة الابتدائية هي المحكمة الأولى التي ترفع أمامها الدعاوى...',
      contentAr: 'المحكمة الابتدائية هي المحكمة الأولى التي ترفع أمامها الدعاوى...',
      category: 'court_info',
      views: 123,
      courtId: 'cairo-north-primary',
      isPublished: true,
    },
  ]

  for (const guide of guides) {
    await prisma.legalGuide.upsert({
      where: { id: guide.id },
      update: {},
      create: guide,
    })
  }
  console.log('Created legal guides')

  // ============ CREATE NOTIFICATIONS ============
  for (const lawyer of createdLawyers) {
    await prisma.notification.create({
      data: {
        userId: lawyer.id,
        title: 'مرحباً بك في شبكة المحامين',
        titleAr: 'مرحباً بك في شبكة المحامين',
        message: 'شكراً لتسجيلك في شبكة المحامين المصريين. ابدأ بتصفح المهام وتقديم عروضك.',
        messageAr: 'شكراً لتسجيلك في شبكة المحامين المصريين. ابدأ بتصفح المهام وتقديم عروضك.',
        type: 'system',
        isRead: false,
      },
    })
  }
  console.log('Created notifications')

  // ============ SUMMARY ============
  console.log('\n=== SEED SUMMARY ===')
  console.log(`✅ Admin user: admin@lawyers.com / admin123`)
  console.log(`✅ Governorates: ${governorates.length}`)
  console.log(`✅ Cities: ${cities.length}`)
  console.log(`✅ Courts: ${courts.length}`)
  console.log(`✅ Lawyers: ${createdLawyers.length} (${createdLawyers.filter(l => l.lawyer?.isVerified).length} verified, ${createdLawyers.filter(l => !l.lawyer?.isVerified).length} pending)`)
  console.log(`✅ Tasks: ${tasks.length}`)
  console.log(`✅ Service Packages: ${servicePackages.length}`)
  console.log(`✅ Badges: ${badges.length}`)
  console.log(`✅ Legal Templates: ${templates.length}`)
  console.log(`✅ Legal Guides: ${guides.length}`)
  console.log('\n=== Lawyer Accounts for Testing ===')
  console.log('Verified Lawyers:')
  createdLawyers.filter(l => l.lawyer?.isVerified).forEach(l => {
    console.log(`  - ${l.email} / password123 (or test123)`)
  })
  console.log('\nPending Verification:')
  createdLawyers.filter(l => !l.lawyer?.isVerified).forEach(l => {
    console.log(`  - ${l.email} / pass123`)
  })
  console.log('\n✅ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
