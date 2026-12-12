import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { randomPin, randomToken } from "@/lib/utils";

const schema = z.object({
  title: z.string().trim().min(2).optional(),
  year: z.coerce.number().int().min(2024).max(2100).optional(),
  recipientName: z.string().trim().nullable().optional(),
  coverMessage: z.string().trim().nullable().optional(),
  woodBase: z.enum(["OAK", "PINE", "WALNUT", "NONE"]).optional(),
  layout: z.enum(["PHOTO_TOP", "CALENDAR_TOP", "PHOTO_LEFT", "PHOTO_RIGHT", "PHOTO_FULL", "PHOTO_SPLIT", "GRID_QUARTER", "POLAROID", "STRIP_FILM", "CIRCLE_PHOTO", "TWO_MONTH", "SIDE_NOTES", "BLOC_DAY"]).optional(),
  accentColor: z.string().trim().optional(),
  paperColor: z.string().trim().optional(),
  showLunar: z.boolean().optional(),
  fontFamily: z.enum(["SANS", "SERIF", "SCRIPT", "MONO"]).optional(),
  numeralStyle: z.enum(["ARABIC", "ROMAN", "OUTLINE"]).optional(),
  accentColor2: z.string().trim().nullable().optional(),
  monthlyMessage: z.boolean().optional(),
  tarotEnabled: z.boolean().optional(),
  templateId: z.string().optional(),
  contributeOpen: z.boolean().optional(),
  contributeNote: z.string().trim().nullable().optional(),
  notifyEmail: z.string().trim().email().nullable().optional(),
  recapMusicUrl: z.string().trim().nullable().optional(),
  regenerateTokens: z.boolean().optional(),
  regeneratePin: z.boolean().optional(),
});

async function ownProject(id: string, userId: string, role: string) {
  const project = await prisma.calendarProject.findUnique({ where: { id } });
  if (!project) return null;
  if (project.userId !== userId && role !== "ADMIN") return null;
  return project;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const project = await ownProject(id, user.id, user.role);
    if (!project) return fail("Không tìm thấy bộ lịch này", 404);

    const body = schema.parse(await request.json());
    const { regenerateTokens, regeneratePin, ...rest } = body;

    const updated = await prisma.calendarProject.update({
      where: { id },
      data: {
        ...rest,
        ...(regenerateTokens ? { contributeToken: randomToken(10), shareToken: randomToken(10) } : {}),
        ...(regeneratePin ? { managePin: randomPin() } : {}),
      },
    });

    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const project = await ownProject(id, user.id, user.role);
    if (!project) return fail("Không tìm thấy bộ lịch này", 404);

    const orders = await prisma.order.count({ where: { projectId: id } });
    if (orders > 0) return fail("Bộ lịch đã có đơn hàng nên không xóa được", 409);

    await prisma.calendarProject.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
