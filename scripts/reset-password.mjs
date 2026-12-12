import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const [email, password] = process.argv.slice(2);
const normalizedEmail = email?.trim().toLowerCase();

if (!normalizedEmail || !password) {
  console.error("Cách dùng: node scripts/reset-password.mjs <email> <mật-khẩu-mới>");
  process.exit(1);
}

if (password.length < 8 || password.length > 128) {
  console.error("Mật khẩu mới phải có từ 8 đến 128 ký tự");
  process.exit(1);
}

const prisma = new PrismaClient();

try {
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    console.error("Không tìm thấy tài khoản " + normalizedEmail);
    process.exit(1);
  }
  await prisma.user.update({
    where: { email: normalizedEmail },
    data: {
      password: await bcrypt.hash(password, 10),
      sessionVersion: { increment: 1 },
    },
  });
  console.log("Đã đổi mật khẩu cho " + normalizedEmail + " (" + user.role + ")");
} finally {
  await prisma.$disconnect();
}
