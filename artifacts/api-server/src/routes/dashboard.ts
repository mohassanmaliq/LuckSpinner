import { Router } from "express";
import { eq, count, sql } from "drizzle-orm";
import { db, drawsTable, entriesTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import type { Request, Response } from "express";

const router = Router();

router.use(requireAuth as any);

// GET /dashboard
router.get("/", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;

  // Get all draw stats for this host
  const drawStats = await db
    .select({
      draw: drawsTable,
      entryCount: count(entriesTable.id),
    })
    .from(drawsTable)
    .leftJoin(entriesTable, eq(entriesTable.drawId, drawsTable.id))
    .where(eq(drawsTable.hostId, userId))
    .groupBy(drawsTable.id)
    .orderBy(sql`${drawsTable.createdAt} DESC`);

  const totalDraws = drawStats.length;
  const totalEntries = drawStats.reduce((sum, r) => sum + Number(r.entryCount), 0);
  const completedDraws = drawStats.filter(r => r.draw.status === "completed").length;
  const activeDraws = drawStats.filter(r => r.draw.status === "open").length;

  // Recent draws (up to 5)
  const recentDraws = await Promise.all(
    drawStats.slice(0, 5).map(async ({ draw, entryCount }) => {
      let winnerName: string | null = null;
      let winnerEmail: string | null = null;
      if (draw.winnerId) {
        const winner = await db.select().from(entriesTable).where(eq(entriesTable.id, draw.winnerId)).limit(1);
        if (winner.length) {
          winnerName = winner[0].userName;
          winnerEmail = winner[0].userEmail;
        }
      }
      return {
        id: draw.id,
        hostId: draw.hostId,
        hostName: draw.hostName,
        title: draw.title,
        prizeName: draw.prizeName,
        description: draw.description ?? null,
        joinCode: draw.joinCode,
        animationStyle: draw.animationStyle,
        status: draw.status,
        logoUrl: draw.logoUrl ?? null,
        accentColor: draw.accentColor ?? null,
        deadlineAt: draw.deadlineAt ? draw.deadlineAt.toISOString() : null,
        winnerId: draw.winnerId ?? null,
        winnerName,
        winnerEmail,
        entryCount: Number(entryCount),
        createdAt: draw.createdAt.toISOString(),
      };
    })
  );

  res.json({
    totalDraws,
    totalEntries,
    completedDraws,
    activeDraws,
    recentDraws,
  });
});

export default router;
