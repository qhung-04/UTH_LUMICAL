import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { randomPin, randomToken } from "@/lib/utils";

const schema = z.object({
  templateId: z.string().min(1, "Vui lòng chọn một mẫu lịch"),
  title: z.string().trim().min(2, "Tên bộ lịch phải có ít nhất 2 ký tự"),
  year: z.coerce.number().int().min(2024).max(2100),
  recipientName: z.string().trim().optional().or(z.literal("")),
  coverMessage: z.string().trim().optional().or(z.literal("")),
  woodBase: z.enum(["OAK", "PINE", "WALNUT", "NONE"]).optional(),
  monthlyMessage: z.boolean().optional(),
  tarotEnabled: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());

    const template = await prisma.template.findUnique({ where: { id: body.templateId } });
    if (!template) return fail("Không tìm thấy mẫu lịch", 404);

    const project = await prisma.calendarProject.create({
      data: {
        userId: user.id,
        templateId: body.templateId,
        layout: template.layout,
        accentColor: template.accentColor,
        paperColor: template.paperColor,
        showLunar: template.showLunar,
        title: body.title,
        year: body.year,
        recipientName: body.recipientName || null,
        coverMessage: body.coverMessage || null,
        woodBase: body.woodBase ?? "OAK",
        monthlyMessage: body.monthlyMessage ?? false,
        tarotEnabled: body.tarotEnabled ?? true,
        shareToken: randomToken(10),
        manageToken: randomToken(10),
        managePin: randomPin(),
        contributeToken: randomToken(10),
        notifyEmail: user.email,
        months: {
          create: Array.from({ length: 12 }, (_, index) => ({ month: index + 1 })),
        },
      },
    });

    return ok({ id: project.id, shareToken: project.shareToken });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET() {
  try {
    const user = await requireUser();
    const projects = await prisma.calendarProject.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      include: { template: true, _count: { select: { wishes: true, orders: true } } },
    });
    return ok(projects);
  } catch (error) {
    return handleError(error);
  }
}
