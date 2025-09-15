import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing
  await prisma.review.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash('Admin@1234', 10);
  const patientPassword = await bcrypt.hash('Patient@1234', 10);
  const doctorPassword = await bcrypt.hash('Doctor@1234', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      firstName: 'Site',
      lastName: 'Admin',
      role: 'ADMIN',
    },
  });

  const patient = await prisma.user.create({
    data: {
      email: 'patient@example.com',
      passwordHash: patientPassword,
      firstName: 'Jane',
      lastName: 'Doe',
      phone: '+1-555-0100',
    },
  });

  const doctorsData = [
    {
      firstName: 'Alice', lastName: 'Hart', email: 'alice.hart@clinic.com', passwordHash: doctorPassword, specialty: 'Cardiology', licenseNumber: 'LIC-CARD-1001', yearsExperience: 12, bio: 'Board-certified cardiologist focusing on preventive care and cardiac imaging.', languages: ['English', 'Spanish'], insuranceAccepted: ['Aetna', 'Blue Cross'], consultationFee: '200.00', city: 'San Francisco', state: 'CA'
    },
    {
      firstName: 'Brian', lastName: 'Stone', email: 'brian.stone@clinic.com', passwordHash: doctorPassword, specialty: 'Dermatology', licenseNumber: 'LIC-DERM-1002', yearsExperience: 9, bio: 'Dermatologist specializing in acne, eczema, and skin cancer screenings.', languages: ['English'], insuranceAccepted: ['UnitedHealthcare', 'Cigna'], consultationFee: '150.00', city: 'New York', state: 'NY'
    },
    {
      firstName: 'Cynthia', lastName: 'Nguyen', email: 'cynthia.nguyen@clinic.com', passwordHash: doctorPassword, specialty: 'Pediatrics', licenseNumber: 'LIC-PED-1003', yearsExperience: 7, bio: 'Pediatrician offering compassionate care for infants to adolescents.', languages: ['English', 'Vietnamese'], insuranceAccepted: ['Blue Cross', 'Kaiser'], consultationFee: '120.00', city: 'Seattle', state: 'WA'
    },
    {
      firstName: 'David', lastName: 'Osei', email: 'david.osei@clinic.com', passwordHash: doctorPassword, specialty: 'Orthopedics', licenseNumber: 'LIC-ORTH-1004', yearsExperience: 15, bio: 'Orthopedic surgeon with focus on sports injuries and joint replacement.', languages: ['English'], insuranceAccepted: ['Aetna', 'Cigna'], consultationFee: '250.00', city: 'Chicago', state: 'IL'
    },
    {
      firstName: 'Elena', lastName: 'Rossi', email: 'elena.rossi@clinic.com', passwordHash: doctorPassword, specialty: 'Neurology', licenseNumber: 'LIC-NEUR-1005', yearsExperience: 11, bio: 'Neurologist specializing in migraines and movement disorders.', languages: ['English', 'Italian'], insuranceAccepted: ['UnitedHealthcare'], consultationFee: '220.00', city: 'Boston', state: 'MA'
    },
    {
      firstName: 'Farah', lastName: 'Khan', email: 'farah.khan@clinic.com', passwordHash: doctorPassword, specialty: 'Endocrinology', licenseNumber: 'LIC-ENDO-1006', yearsExperience: 10, bio: 'Endocrinologist focused on diabetes and thyroid disorders.', languages: ['English', 'Urdu'], insuranceAccepted: ['Blue Cross', 'Aetna'], consultationFee: '180.00', city: 'Houston', state: 'TX'
    },
    {
      firstName: 'George', lastName: 'Liu', email: 'george.liu@clinic.com', passwordHash: doctorPassword, specialty: 'Ophthalmology', licenseNumber: 'LIC-OPHT-1007', yearsExperience: 8, bio: 'Ophthalmologist treating glaucoma, cataracts, and refractive errors.', languages: ['English', 'Mandarin'], insuranceAccepted: ['Cigna', 'Kaiser'], consultationFee: '170.00', city: 'San Jose', state: 'CA'
    },
    {
      firstName: 'Hannah', lastName: 'Miller', email: 'hannah.miller@clinic.com', passwordHash: doctorPassword, specialty: 'Psychiatry', licenseNumber: 'LIC-PSY-1008', yearsExperience: 13, bio: 'Psychiatrist with interest in anxiety, depression, and ADHD.', languages: ['English'], insuranceAccepted: ['UnitedHealthcare'], consultationFee: '230.00', city: 'Austin', state: 'TX'
    },
    {
      firstName: 'Imran', lastName: 'Sheikh', email: 'imran.sheikh@clinic.com', passwordHash: doctorPassword, specialty: 'Gastroenterology', licenseNumber: 'LIC-GAST-1009', yearsExperience: 9, bio: 'Gastroenterologist treating IBS, GERD, and liver diseases.', languages: ['English', 'Arabic'], insuranceAccepted: ['Aetna', 'Blue Cross'], consultationFee: '210.00', city: 'Los Angeles', state: 'CA'
    },
    {
      firstName: 'Julia', lastName: 'Santos', email: 'julia.santos@clinic.com', passwordHash: doctorPassword, specialty: 'Family Medicine', licenseNumber: 'LIC-FAM-1010', yearsExperience: 6, bio: 'Family physician providing comprehensive primary care for all ages.', languages: ['English', 'Portuguese'], insuranceAccepted: ['Cigna', 'Kaiser'], consultationFee: '130.00', city: 'Miami', state: 'FL'
    },
  ];

  const doctors = await Promise.all(
    doctorsData.map((d) =>
      prisma.doctor.create({
        data: {
          ...d,
          languages: d.languages,
          insuranceAccepted: d.insuranceAccepted,
          consultationFee: new prisma.Prisma.Decimal(d.consultationFee),
        } as any,
      })
    )
  );

  // Create a few reviews
  for (let i = 0; i < doctors.length; i++) {
    const rating = 4 + (i % 2); // 4 or 5
    await prisma.review.create({
      data: {
        doctorId: doctors[i].id,
        patientId: patient.id,
        rating,
        comment: `Great experience with Dr. ${doctors[i].lastName}.` ,
      },
    });
  }

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

