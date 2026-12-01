import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * CRAVORA Database Seed Entry Point (Stage 2 Foundation)
 * Intentionally contains no fake or production seed records at this stage.
 * Transaction-safe seed routines will be added once database migrations are applied.
 */
async function main(): Promise<void> {
  // Stage 2: Schema foundation only. No records inserted.
  void prisma;
}

main()
  .catch((error) => {
    console.error('Seed execution failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
