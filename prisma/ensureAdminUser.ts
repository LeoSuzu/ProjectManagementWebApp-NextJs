// Tuotantoturvallinen admin-käyttäjän varmistus.
// Toisin kuin seedData.ts, tämä EI poista olemassa olevaa dataa.
// Luo admin-käyttäjän vain jos sellaista ei vielä ole.
import argon2 from "argon2";
import { prisma } from "../lib/prisma";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("ensureAdmin: ADMIN_EMAIL tai ADMIN_PASSWORD puuttuu -> ohitetaan");
    return;
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log(`ensureAdmin: admin-käyttäjä on jo olemassa (${email}) -> ok`);
    return;
  }

  const passwordHash = await argon2.hash(password);

  await prisma.user.create({
    data: {
      email,
      role: "ADMIN",
      passwordHash,
    },
  });

  console.log(`ensureAdmin: luotu admin-käyttäjä (${email})`);
}

main()
  .catch((e) => {
    console.error("ensureAdmin epäonnistui:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
