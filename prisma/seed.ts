/**
 * One-time migration of the original hardcoded content (as of the last commit before
 * Phase 2) into Postgres. Run with `npx prisma db seed` (or automatically via
 * `prisma migrate dev`) against an empty database - it upserts by slug, so running it
 * again is harmless.
 */
import { PrismaClient } from "@prisma/client";
import { teamDefaults } from "../src/content/teamDefaults";
import { pricingDefaults } from "../src/content/pricingDefaults";

const prisma = new PrismaClient();

// The team rows live in src/content/teamDefaults.ts, shared with the site's fallback.
const team = teamDefaults;

// The price list lives in src/content/pricingDefaults.ts, shared with the site's fallback.
const priceGroups = pricingDefaults;

async function main() {
  for (const [index, member] of team.entries()) {
    await prisma.dentist.upsert({
      where: { slug: member.slug },
      create: { ...member, order: index },
      update: { ...member, order: index },
    });
  }
  console.log(`Seeded ${team.length} dentists.`);

  let itemCount = 0;
  for (const [groupOrder, group] of priceGroups.entries()) {
    for (const [itemOrder, item] of group.items.entries()) {
      await prisma.priceItem.upsert({
        where: { slug: item.slug },
        create: {
          ...item,
          note: item.note ?? null,
          groupSlug: group.slug,
          groupTitle: group.title,
          groupOrder,
          itemOrder,
        },
        update: {
          ...item,
          note: item.note ?? null,
          groupSlug: group.slug,
          groupTitle: group.title,
          groupOrder,
          itemOrder,
        },
      });
      itemCount++;
    }
  }
  console.log(`Seeded ${itemCount} price items across ${priceGroups.length} groups.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
