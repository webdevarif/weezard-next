import type { PrismaClient } from "../../src/generated/prisma/client";

export type SeedCounts = {
  inserted: number;
  skipped: number;
};

export type SeederResult = {
  entity: string;
  inserted: number;
  skipped: number;
};

export type SeedContext = {
  prisma: PrismaClient;
  mediaByUrl: Map<string, string>;
};
