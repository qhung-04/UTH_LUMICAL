import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";

const schema = z.object({ isBlocked: z.boolean() });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = schema.parse(await request.json());

    const user = await prisma.user.update({ where: { id }, data: { isBlocked: body.isBlocked } });
    return ok({ id: user.id, isBlocked: user.isBlocked });
  } catch (error) {
    return handleError(error);
  }
}
