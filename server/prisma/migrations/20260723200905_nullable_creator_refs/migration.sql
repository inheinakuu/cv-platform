-- Prisma's diff engine doesn't understand the hand-written GENERATED STORED
-- "searchVector" column from the previous migration (it's an Unsupported
-- type) and tried to drop its GIN index / touch its default here — removed;
-- this migration only changes the createdById FKs to nullable + SetNull.

-- DropForeignKey
ALTER TABLE "Attribute" DROP CONSTRAINT "Attribute_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Position" DROP CONSTRAINT "Position_createdById_fkey";

-- AlterTable
ALTER TABLE "Attribute" ALTER COLUMN "createdById" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Position" ALTER COLUMN "createdById" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Attribute" ADD CONSTRAINT "Attribute_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Position" ADD CONSTRAINT "Position_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
