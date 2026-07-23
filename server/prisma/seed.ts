import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Categories are a plain lookup table with no UI for creating/editing them
// (per spec) — app owners add new ones directly in the database. These four
// are the example categories from the spec.
const CATEGORIES = ['Certification', 'Domain Knowledge', 'Personal Information', 'Soft Skills'];

// The four mandatory "Me" fields, modeled as ordinary (but undeletable)
// Attributes so they can be selected into a Position template like any other.
const BUILT_IN_ATTRIBUTES = [
  { builtInKey: 'FIRST_NAME' as const, name: 'First Name', type: 'STRING' as const, description: 'Candidate first name.' },
  { builtInKey: 'LAST_NAME' as const, name: 'Last Name', type: 'STRING' as const, description: 'Candidate last name.' },
  { builtInKey: 'LOCATION' as const, name: 'Location', type: 'STRING' as const, description: 'Candidate location.' },
  { builtInKey: 'PHOTO' as const, name: 'Photo', type: 'IMAGE' as const, description: 'Candidate profile photo.' },
];

async function main() {
  for (const name of CATEGORIES) {
    await prisma.category.upsert({ where: { name }, create: { name }, update: {} });
  }

  const personalInfo = await prisma.category.findUniqueOrThrow({ where: { name: 'Personal Information' } });

  for (const attr of BUILT_IN_ATTRIBUTES) {
    await prisma.attribute.upsert({
      where: { builtInKey: attr.builtInKey },
      create: { ...attr, isBuiltIn: true, categoryId: personalInfo.id },
      update: { name: attr.name, description: attr.description },
    });
  }

  console.log('Seed complete.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
