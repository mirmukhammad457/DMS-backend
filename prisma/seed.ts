import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

async function main() {
  const superadminEmail = getRequiredEnv('SUPERADMIN_EMAIL');
  const superadminPassword = getRequiredEnv('SUPERADMIN_PASSWORD');
  const superadminFirstName = getRequiredEnv('SUPERADMIN_FIRST_NAME');
  const superadminLastName = getRequiredEnv('SUPERADMIN_LAST_NAME');

  const hashedSuperadminPassword = await argon2.hash(superadminPassword);

  await prisma.user.upsert({
    where: { email: superadminEmail },
    update: {},
    create: {
      role: 'SUPERADMIN',
      firstName: superadminFirstName,
      lastName: superadminLastName,
      email: superadminEmail,
      password: hashedSuperadminPassword,
    },
  });

  const hashedDoctorPassword = await argon2.hash('Test@1234');

  await prisma.user.upsert({
    where: { email: 'doctor@dms.com' },
    update: {},
    create: {
      role: 'DOCTOR',
      firstName: 'Doctor',
      lastName: 'User',
      email: 'doctor@dms.com',
      phone: '+998907654321',
      password: hashedDoctorPassword,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async () => {
    await prisma.$disconnect();
    process.exit(1);
  });
