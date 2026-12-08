import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockPoolCtor, mockPrismaPgCtor, mockPrismaClientCtor, mockConnect } =
  vi.hoisted(() => ({
    mockPoolCtor: vi.fn(),
    mockPrismaPgCtor: vi.fn(),
    mockPrismaClientCtor: vi.fn(),
    mockConnect: vi.fn(),
  }));

vi.mock("pg", () => ({
  Pool: class MockPool {
    options: unknown;
    constructor(options: unknown) {
      this.options = options;
      mockPoolCtor(options);
    }
  },
}));

vi.mock("@prisma/adapter-pg", () => ({
  PrismaPg: class MockPrismaPg {
    pool: unknown;
    constructor(pool: unknown) {
      this.pool = pool;
      mockPrismaPgCtor(pool);
    }
  },
}));

vi.mock("@/generated/prisma/client", () => ({
  PrismaClient: class MockPrismaClient {
    options: unknown;
    adminUser = { findMany: vi.fn() };
    constructor(options: unknown) {
      this.options = options;
      mockPrismaClientCtor(options);
    }
    $connect(this: unknown) {
      return mockConnect(this);
    }
  },
}));

describe("lazy prisma client Proxy", () => {
  const originalEnv = { ...process.env };
  const globalForPrisma = globalThis as unknown as {
    prisma?: unknown;
    pgPool?: unknown;
  };

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete globalForPrisma.prisma;
    delete globalForPrisma.pgPool;
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    delete globalForPrisma.prisma;
    delete globalForPrisma.pgPool;
    process.env = originalEnv;
  });

  it("imports cleanly without DATABASE_URL and ignores Promise.resolve and symbol inspection", async () => {
    delete process.env.DATABASE_URL;

    const mod = await import("./prisma");

    await expect(Promise.resolve(mod.prisma)).resolves.toBe(mod.prisma);
    expect(() =>
      Reflect.get(mod.prisma, Symbol.toStringTag)
    ).not.toThrow();
    expect(Object.prototype.toString.call(mod.prisma)).toBe("[object Object]");
    expect(mockPoolCtor).not.toHaveBeenCalled();
    expect(mockPrismaClientCtor).not.toHaveBeenCalled();
  });

  it("lazily throws a descriptive error on property access when DATABASE_URL is missing", async () => {
    delete process.env.DATABASE_URL;

    const mod = await import("./prisma");

    expect(() => mod.prisma.adminUser).toThrow(
      "DATABASE_URL is not set. Add it to .env.local before initializing PrismaClient."
    );
    expect(mockPoolCtor).not.toHaveBeenCalled();
    expect(mockPrismaClientCtor).not.toHaveBeenCalled();
  });

  it("initializes pg.Pool, PrismaPg adapter, and PrismaClient on first access and binds methods", async () => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/weezard";
    (process.env as Record<string, string | undefined>).NODE_ENV =
      "development";

    const mod = await import("./prisma");
    expect(mockPoolCtor).not.toHaveBeenCalled();
    expect(mockPrismaClientCtor).not.toHaveBeenCalled();

    const adminUser = mod.prisma.adminUser;
    expect(adminUser).toBeDefined();

    expect(mockPoolCtor).toHaveBeenCalledTimes(1);
    expect(mockPoolCtor).toHaveBeenCalledWith({
      connectionString: "postgresql://user:pass@localhost:5432/weezard",
    });
    expect(mockPrismaPgCtor).toHaveBeenCalledTimes(1);
    expect(mockPrismaPgCtor.mock.calls[0][0]).toBe(globalForPrisma.pgPool);
    expect(mockPrismaClientCtor).toHaveBeenCalledTimes(1);
    expect(mockPrismaClientCtor).toHaveBeenCalledWith({
      adapter: expect.objectContaining({ pool: globalForPrisma.pgPool }),
      log: ["warn", "error"],
    });

    const { $connect } = mod.prisma;
    $connect();
    expect(mockConnect).toHaveBeenCalledWith(globalForPrisma.prisma);
  });

  it("reuses globalForPrisma across module reloads in non-production", async () => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/weezard";
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";

    const first = await import("./prisma");
    const firstAdminUser = first.prisma.adminUser;

    vi.resetModules();
    const second = await import("./prisma");
    const secondAdminUser = second.prisma.adminUser;

    expect(secondAdminUser).toBe(firstAdminUser);
    expect(mockPoolCtor).toHaveBeenCalledTimes(1);
    expect(mockPrismaClientCtor).toHaveBeenCalledTimes(1);
  });

  it("caches in module scope in production without attaching to globalThis", async () => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/weezard";
    (process.env as Record<string, string | undefined>).NODE_ENV =
      "production";

    const first = await import("./prisma");
    const adminUser1 = first.prisma.adminUser;
    const adminUser2 = first.prisma.adminUser;

    expect(adminUser1).toBe(adminUser2);
    expect(globalForPrisma.prisma).toBeUndefined();
    expect(globalForPrisma.pgPool).toBeUndefined();
    expect(mockPrismaClientCtor).toHaveBeenCalledTimes(1);
    expect(mockPrismaClientCtor).toHaveBeenCalledWith({
      adapter: expect.any(Object),
      log: ["error"],
    });

    vi.resetModules();
    const second = await import("./prisma");
    const adminUser3 = second.prisma.adminUser;

    expect(adminUser3).not.toBe(adminUser1);
    expect(mockPoolCtor).toHaveBeenCalledTimes(2);
    expect(mockPrismaClientCtor).toHaveBeenCalledTimes(2);
  });
});
