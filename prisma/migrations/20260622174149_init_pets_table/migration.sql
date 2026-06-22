-- CreateEnum
CREATE TYPE "Species" AS ENUM ('dog', 'cat', 'rabbit', 'bird', 'other');

-- CreateEnum
CREATE TYPE "Sex" AS ENUM ('male', 'female', 'unknown');

-- CreateEnum
CREATE TYPE "Size" AS ENUM ('small', 'medium', 'large');

-- CreateTable
CREATE TABLE "Pet" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "species" "Species" NOT NULL,
    "breed" TEXT,
    "age" INTEGER NOT NULL,
    "sex" "Sex" NOT NULL,
    "size" "Size" NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,

    CONSTRAINT "Pet_pkey" PRIMARY KEY ("id")
);
