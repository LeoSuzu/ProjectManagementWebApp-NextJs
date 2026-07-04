import "dotenv/config";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";

async function upsertUser(input: {
  name: string;
  email: string;
  password: string;
  role: "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";
}) {
  const passwordHash = await argon2.hash(input.password);

  return prisma.user.upsert({
    where: { email: input.email },
    update: {
      name: input.name,
      role: input.role,
      passwordHash,
    },
    create: {
      name: input.name,
      email: input.email,
      role: input.role,
      passwordHash,
    },
  });
}

async function main() {
  await prisma.message.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.project.deleteMany();

  // Admin-käyttäjällä on aina sama sähköposti ja salasana, jotta on helppo kirjautua sisään ja testata sovellusta.
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@kesaprojektit.test";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123";

  const admin = await upsertUser({
    name: "Leo Suzuki",
    email: adminEmail,
    password: adminPassword,
    role: "ADMIN",
  });

  const manager = await upsertUser({
    name: "Mikko Mäkinen",
    email: "mikko@kesaprojektit.test",
    password: "ChangeMe123",
    role: "PROJECT_MANAGER",
  });

  const trainee = await upsertUser({
    name: "Robin Suzuki",
    email: "robin@kesaprojektit.test",
    password: "ChangeMe123",
    role: "TRAINEE",
  });

  const traineeTwo = await upsertUser({
    name: "Aada Äikäs",
    email: "aada@kesaprojektit.test",
    password: "ChangeMe123",
    role: "TRAINEE",
  });

  const traineeThree = await upsertUser({
    name: "Elias Ekman",
    email: "elias@kesaprojektit.test",
    password: "ChangeMe123",
    role: "TRAINEE",
  });

  const customerOne = await upsertUser({
    name: "Susan Summers",
    email: "susan@kesaprojektit.test",
    password: "ChangeMe123",
    role: "CUSTOMER",
  });

  const customerTwo = await upsertUser({
    name: "Timo Toivonen",
    email: "timo@kesaprojektit.test",
    password: "ChangeMe123",
    role: "CUSTOMER",
  });

  const mobileGame = await prisma.project.create({
    data: {
      name: "Kesäkampuksen mobiilipeli",
      description:
        "Kevyt MVP, jossa selvitetään voiko TAMKin kesätapahtumista rakentaa pelillinen kokemus.",
      specDocumentLink: "https://tuni.fi/kesaprojekti/specs/mobiilipeli",
      status: "PLANNED",
      createdById: admin.id,
    },
  });

  const bookingSystem = await prisma.project.create({
    data: {
      name: "Tilavarausjärjestelmän päivitys",
      description:
        "Sisäinen kehitysprojekti, jossa siivotaan nykyistä prosessia ja korvataan vanha lomakeviritys.",
      specDocumentLink: "https://tuni.fi/kesaprojekti/specs/tilavaraus",
      status: "ACTIVE",
      createdById: manager.id,
    },
  });

  const classCleanup = await prisma.project.create({
    data: {
      name: "Sulautetun järjestelmän luokan järjestely",
      description:
        "Sulautetun järjestelmän luokka tarvitsee järjestelyä. Komponentit, työvälineet ja ylimääräiset tavarat käydään samalla läpi.",
      specDocumentLink: "https://tuni.fi/kesaprojekti/specs/sulautettu-jarjestelma",
      status: "COMPLETED",
      createdById: trainee.id,
    },
  });

  const team = await prisma.team.create({
    data: {
      name: "BugiBeaverit",
      motto: "Korjataan ensin, kahvit vasta sitten.",
      managerId: manager.id,
      projectId: bookingSystem.id,
    },
  });

  await prisma.teamMember.createMany({
    data: [
      {
        teamId: team.id,
        userId: trainee.id,
      },
      {
        teamId: team.id,
        userId: traineeTwo.id,
      },
    ],
  });

  await prisma.projectMember.createMany({
    data: [
      {
        projectId: bookingSystem.id,
        userId: trainee.id,
        role: "CODER",
      },
      {
        projectId: bookingSystem.id,
        userId: traineeTwo.id,
        role: "DESIGNER",
      },
      {
        projectId: mobileGame.id,
        userId: manager.id,
        role: "PROJECT_MANAGER",
      },
      {
        projectId: classCleanup.id,
        userId: trainee.id,
        role: "ORGANIZER",
      },
      {
        projectId: mobileGame.id,
        userId: traineeThree.id,
        role: "TESTER",
      },
    ],
  });

  await prisma.message.createMany({
    data: [
      {
        text: "Hei, voikko tilavarausprojektin tilannetta päivittää tämän viikon aikana? Etsä viitsi sä?",
        visibility: "PUBLIC",
        authorId: customerOne.id,
        recipientId: manager.id,
      },
      {
        text: "Jep, tämä kuntoon ja laitetaan samalla tiimille viesti.",
        visibility: "PUBLIC",
        authorId: manager.id,
        recipientId: customerOne.id,
      },
      {
        text: "Muistakaa kirjata tunnit tänään, muuten unohdatte ne taas ja sitten on kiire saada ne kasaan ennen kuin viikkoraportti lähtee.",
        visibility: "MEMBERS",
        authorId: manager.id,
        recipientId: trainee.id,
      },
      {
        text: "Selvä, teen vielä tänään uuden testikierroksen ja laitan yhteenvedon.",
        visibility: "MEMBERS",
        authorId: trainee.id,
        recipientId: manager.id,
      },
      {
        text: "Mobiilipelistä olisi kiva saada lyhyt tilannekatsaus myös asiakkaalle.",
        visibility: "PUBLIC",
        authorId: customerTwo.id,
        recipientId: admin.id,
      },
      {
        text: "Laitetaan katsaus tulemaan. Samalla tarkistetaan seuraavat välitavoitteet.",
        visibility: "PUBLIC",
        authorId: admin.id,
        recipientId: customerTwo.id,
      },
    ],
  });

  console.log("Seed valmis: käyttäjät, projektit, tiimi, projektijäsenyydet ja viestit luotu.");
}

main()
  .catch((error) => {
    console.error("Seed epäonnistui", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
