-- AlterEnum
ALTER TYPE "MovieStatus" ADD VALUE 'PRESALE';

-- AlterTable
ALTER TABLE "Movie" ADD COLUMN     "trailerUrl" TEXT;
