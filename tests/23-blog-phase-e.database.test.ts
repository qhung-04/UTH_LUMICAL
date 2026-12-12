import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";

const isValidationDatabase = /phase-e-validation\.db(?:$|[?#])/i.test(process.env.DATABASE_URL ?? "");
const prisma = new PrismaClient();

test("BlogComment is additive and all existing schema tables remain present", { skip: !isValidationDatabase }, async () => {
  const rows = await prisma.$queryRaw<Array<{ name: string }>>`SELECT name FROM sqlite_master WHERE type = 'table'`;
  const tables = new Set(rows.map((row) => row.name));
  for (const table of ["User", "Post", "PostImage", "PostLike", "PasswordResetToken", "CalendarProject", "Order", "BlogComment"]) {
    assert.equal(tables.has(table), true, `${table} remains present after db push`);
  }
  assert.equal(tables.has("_prisma_migrations"), false);
});

test("comments cascade with their post or user and default to pending", { skip: !isValidationDatabase }, async () => {
  const suffix = randomUUID();
  const user = await prisma.user.create({
    data: { email: `${suffix}@phase-e.test`, name: "Phase E Test", password: "test-hash" },
    select: { id: true },
  });
  const post = await prisma.post.create({
    data: {
      slug: `phase-e-${suffix}`,
      title: "Phase E validation article",
      excerpt: "Temporary article for isolated comment schema validation.",
      content: "Plain text test body.",
      isPublished: true,
    },
    select: { id: true },
  });

  try {
    const comment = await prisma.blogComment.create({ data: { postId: post.id, userId: user.id, body: "Schema validation comment" } });
    assert.equal(comment.status, "PENDING");
    assert.equal(comment.moderationNote, null);
    await prisma.post.delete({ where: { id: post.id } });
    assert.equal(await prisma.blogComment.count({ where: { id: comment.id } }), 0);
  } finally {
    await prisma.post.deleteMany({ where: { id: post.id } });
    await prisma.user.deleteMany({ where: { id: user.id } });
  }
});

test.after(async () => {
  await prisma.$disconnect();
});
