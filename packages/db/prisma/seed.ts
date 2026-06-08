import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean existing data first to avoid duplicate errors on re-run
  await prisma.modelProviderMapping.deleteMany();
  await prisma.model.deleteMany();
  await prisma.provider.deleteMany();
  await prisma.company.deleteMany();

  const google = await prisma.company.create({
    data: {
      name: "Google",
      website: "https://google.com",
    },
  });

  const googleApi = await prisma.provider.create({
    data: {
      name: "Google API",
      website: "https://ai.google.dev",
    },
  });

  const models = [
    { name: "Gemini 2.5 Flash", slug: "google/gemini-2.5-flash" },
    { name: "Gemini 2.5 Pro", slug: "google/gemini-2.5-pro" },
    { name: "Gemini 2.0 Flash", slug: "google/gemini-2.0-flash" },
    { name: "Gemini 2.0 Flash Lite", slug: "google/gemini-2.0-flash-lite" },
    { name: "Gemini Flash Latest", slug: "google/gemini-flash-latest" },
    { name: "Gemini Pro Latest", slug: "google/gemini-pro-latest" },
  ];

  for (const model of models) {
    const created = await prisma.model.create({
      data: {
        name: model.name,
        slug: model.slug,
        companyId: google.id,
      },
    });

    await prisma.modelProviderMapping.create({
      data: {
        modelId: created.id,
        providerId: googleApi.id,
        inputTokenCost: 1,
        outputTokenCost: 2,
      },
    });
  }

  console.log("Seeded successfully with", models.length, "models");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());