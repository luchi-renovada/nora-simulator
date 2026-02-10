/*
  Warnings:

  - Added the required column `workCompleted` to the `Feedback` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Feedback" ADD COLUMN     "workCompleted" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "Request" ADD COLUMN     "photos" TEXT[] DEFAULT ARRAY[]::TEXT[];
