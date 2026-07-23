-- CreateEnum
CREATE TYPE "MovieCategory" AS ENUM ('NORMAL', 'PRESALE', 'PREMIERE');

-- Add category first while the old MovieStatus enum still contains legacy values.
ALTER TABLE "Movie" ADD COLUMN "category" "MovieCategory" NOT NULL DEFAULT 'NORMAL';

-- Preserve legacy semantic values that were incorrectly stored in status.
UPDATE "Movie"
SET "category" = CASE
  WHEN "status"::text = 'PRESALE' THEN 'PRESALE'::"MovieCategory"
  WHEN "status"::text = 'PREMIERE' THEN 'PREMIERE'::"MovieCategory"
  ELSE 'NORMAL'::"MovieCategory"
END;

-- Convert every public/special legacy status to ACTIVE before recreating the enum.
UPDATE "Movie"
SET "status" = 'ACTIVE'
WHERE "status"::text IN ('PRESALE', 'PREMIERE', 'COMING_SOON');

-- Recreate MovieStatus with only visibility states.
ALTER TYPE "MovieStatus" RENAME TO "MovieStatus_old";
CREATE TYPE "MovieStatus" AS ENUM ('ACTIVE', 'INACTIVE');
ALTER TABLE "Movie" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Movie" ALTER COLUMN "status" TYPE "MovieStatus" USING ("status"::text::"MovieStatus");
ALTER TABLE "Movie" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
DROP TYPE "MovieStatus_old";
