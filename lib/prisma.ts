import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

type PrismaClientInstance = InstanceType<typeof PrismaClient>;

// Next.js käynnistää development-moodissa HMR:n (Hot Module Replacement) takia
// moduulit uudelleen, jolloin normaali `new PrismaClient()` loisi uuden yhteyden
// joka kerralla. Tallennetaan instanssi globalThis:iin, jotta yhteyspooli pysyy samana.
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClientInstance;
};

// PrismaPg-adapteri hoitaa yhteydenpidon PostgreSQL-tietokantaan suoraan pg-kirjaston kautta.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
