import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { fail, handleError, ok } from "@/lib/api";

const schema = z.object({
  token: z.string().min(1),
  month: z.coerce.number().int().min(1).max(12),
  viewerName: z.string().trim().max(60).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const project = await prisma.calendarProject.findUnique({ where: { shareToken: body.token } });
    if (!project) return fail("Bộ lịch không tồn tại", 404);

    await prisma.reaction.create({
      data: { projectId: project.id, month: body.month, viewerName: body.viewerName || null },
    });

    const total = await prisma.reaction.count({ where: { projectId: project.id } });
    return ok({ total });
  } catch (error) {
    return handleError(error);
  }
}
