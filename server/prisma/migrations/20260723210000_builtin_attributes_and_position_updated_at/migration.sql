-- CreateEnum
CREATE TYPE "BuiltInKey" AS ENUM ('FIRST_NAME', 'LAST_NAME', 'LOCATION', 'PHOTO');

-- AlterTable: Attribute gets description + built-in flag/key
ALTER TABLE "Attribute" ADD COLUMN "description" TEXT;
ALTER TABLE "Attribute" ADD COLUMN "isBuiltIn" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Attribute" ADD COLUMN "builtInKey" "BuiltInKey";

-- CreateIndex
CREATE UNIQUE INDEX "Attribute_builtInKey_key" ON "Attribute"("builtInKey");

-- AlterTable: Position gets updatedAt, backfilled from createdAt for existing rows
ALTER TABLE "Position" ADD COLUMN "updatedAt" TIMESTAMP(3);
UPDATE "Position" SET "updatedAt" = "createdAt" WHERE "updatedAt" IS NULL;
ALTER TABLE "Position" ALTER COLUMN "updatedAt" SET NOT NULL;
