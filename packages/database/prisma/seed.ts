import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await prisma.category.createMany({
    data: [
      { slug: "business", name: "کسب و کار" },
      { slug: "education", name: "آموزشی" },
      { slug: "marketing", name: "بازاریابی" },
      { slug: "medical", name: "پزشکی" },
      { slug: "infographic", name: "اینفوگرافیک" },
    ],
    skipDuplicates: true,
  });

  // §19 — feature flags start disabled; enabling is an explicit admin action,
  // never a deploy-time default flip.
  await prisma.featureFlag.createMany({
    data: [
      {
        key: "recommendations.embedding_similarity",
        description: "Use embedding-based similarity search instead of rule-based recommendations (§13.3)",
        enabled: false,
        rolloutPercentage: 0,
      },
      {
        key: "ai.auto_description",
        description: "Show the AI-suggested description button in the admin product editor (§14)",
        enabled: false,
        rolloutPercentage: 0,
      },
      {
        key: "ai.category_suggestion",
        description: "Show AI category suggestions in the admin product editor (§14)",
        enabled: false,
        rolloutPercentage: 0,
      },
    ],
    skipDuplicates: true,
  });

  console.warn("✅ Seed complete.");
}

main()
  .catch((error: unknown) => {
    console.error("❌ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
