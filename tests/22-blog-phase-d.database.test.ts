import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";

const isValidationDatabase = /phase-d-validation\.db(?:$|[?#])/i.test(process.env.DATABASE_URL ?? "");
const prisma = new PrismaClient();

test("PostLike is additive and existing schema tables remain present", { skip: !isValidationDatabase }, async () => {
  const rows = await prisma.$queryRaw<Array<{ name: string }>>`SELECT name FROM sqlite_master WHERE type = 'table'`;
  const tables = new Set(rows.map((row) => row.name));
  for (const table of ["User", "Post", "PostImage", "PasswordResetToken", "CalendarProject", "Order", "PostLike"]) {
    assert.equal(tables.has(table), true, `${table} table is present after db push`);
  }
  assert.equal(tables.has("_prisma_migrations"), false, "the db push strategy does not introduce migration history");
});

test("database uniqueness makes concurrent likes idempotent and unlike never goes negative", { skip: !isValidationDatabase }, async () => {
  const suffix = randomUUID();
  const user = await prisma.user.create({
    data: { email: `${suffix}@phase-d.test`, name: "Phase D Test", password: "test-hash" },
    select: { id: true },
  });
  const post = await prisma.post.create({
    data: {
      slug: `phase-d-${suffix}`,
      title: "Phase D validation article",
      excerpt: "Temporary validation article for isolated database tests.",
      content: "Test content",
      isPublished: true,
    },
    select: { id: true },
  });

  try {
    await Promise.all(Array.from({ length: 12 }, () => prisma.postLike.upsert({
      where: { postId_userId: { postId: post.id, userId: user.id } },
      create: { postId: post.id, userId: user.id },
      update: {},
    })));
    assert.equal(await prisma.postLike.count({ where: { postId: post.id } }), 1);

    await assert.rejects(
      prisma.postLike.create({ data: { postId: post.id, userId: user.id } }),
      (error: unknown) => error instanceof Error && "code" in error && error.code === "P2002",
    );

    await prisma.postLike.deleteMany({ where: { postId: post.id, userId: user.id } });
    await prisma.postLike.deleteMany({ where: { postId: post.id, userId: user.id } });
    assert.equal(await prisma.postLike.count({ where: { postId: post.id } }), 0);
  } finally {
    await prisma.post.delete({ where: { id: post.id } });
    await prisma.user.delete({ where: { id: user.id } });
  }
});

test.after(async () => {
  await prisma.$disconnect();
});
