import { Router } from "express";
import { eq, and, count, sql } from "drizzle-orm";
import { db, drawsTable, entriesTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { generateJoinCode } from "../lib/joinCode";
import { sendWinnerEmail } from "../lib/email";
import { getClerkUser } from "../lib/clerkUser";
import type { Request, Response } from "express";

const router = Router();

// Helper to get draw with entry count
async function getDrawWithCount(drawId: number) {
  const draws = await db
    .select({
      draw: drawsTable,
      entryCount: count(entriesTable.id),
    })
    .from(drawsTable)
    .leftJoin(entriesTable, eq(entriesTable.drawId, drawsTable.id))
    .where(eq(drawsTable.id, drawId))
    .groupBy(drawsTable.id);

  if (!draws.length) return null;
  const { draw, entryCount } = draws[0];

  // Get winner info if set
  let winnerName: string | null = null;
  let winnerEmail: string | null = null;
  if (draw.winnerId) {
    const winner = await db
      .select()
      .from(entriesTable)
      .where(eq(entriesTable.id, draw.winnerId))
      .limit(1);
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
}

// GET /draws/code/:code — public, get draw by join code
router.get("/code/:code", async (req: Request, res: Response) => {
  const { code } = req.params;
  const draws = await db
    .select({
      draw: drawsTable,
      entryCount: count(entriesTable.id),
    })
    .from(drawsTable)
    .leftJoin(entriesTable, eq(entriesTable.drawId, drawsTable.id))
    .where(eq(drawsTable.joinCode, (String(code)).toUpperCase()))
    .groupBy(drawsTable.id);

  if (!draws.length) {
    res.status(404).json({ error: "Draw not found" });
    return;
  }

  const { draw, entryCount } = draws[0];
  let winnerName: string | null = null;
  if (draw.winnerId) {
    const winner = await db.select().from(entriesTable).where(eq(entriesTable.id, draw.winnerId)).limit(1);
    if (winner.length) winnerName = winner[0].userName;
  }

  res.json({
    id: draw.id,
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
    entryCount: Number(entryCount),
    hostName: draw.hostName,
  });
});

// All routes below require auth
router.use(requireAuth as any);

// GET /draws — list host's draws
router.get("/", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;

  const draws = await db
    .select({
      draw: drawsTable,
      entryCount: count(entriesTable.id),
    })
    .from(drawsTable)
    .leftJoin(entriesTable, eq(entriesTable.drawId, drawsTable.id))
    .where(eq(drawsTable.hostId, userId))
    .groupBy(drawsTable.id)
    .orderBy(sql`${drawsTable.createdAt} DESC`);

  const result = await Promise.all(
    draws.map(async ({ draw, entryCount }) => {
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

  res.json(result);
});

// POST /draws — create a draw
router.post("/", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const { title, prizeName, description, animationStyle, logoUrl, accentColor, deadlineAt } = req.body;

  if (!title?.trim() || !prizeName?.trim() || !animationStyle) {
    res.status(400).json({ error: "title, prizeName, and animationStyle are required" });
    return;
  }

  // Get host name from Clerk user profile
  const { name: hostName } = await getClerkUser(userId);

  // Generate unique join code
  let joinCode = generateJoinCode();
  let attempts = 0;
  while (attempts < 10) {
    const existing = await db.select().from(drawsTable).where(eq(drawsTable.joinCode, joinCode)).limit(1);
    if (!existing.length) break;
    joinCode = generateJoinCode();
    attempts++;
  }

  const [draw] = await db.insert(drawsTable).values({
    hostId: userId,
    hostName,
    title: title.trim(),
    prizeName: prizeName.trim(),
    description: description?.trim() || null,
    joinCode,
    animationStyle,
    status: "open",
    logoUrl: logoUrl || null,
    accentColor: accentColor || null,
    deadlineAt: deadlineAt ? new Date(deadlineAt) : null,
  }).returning();

  const result = await getDrawWithCount(draw.id);
  res.status(201).json(result);
});

// GET /draws/:id — host view
router.get("/:id", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const result = await getDrawWithCount(id);
  if (!result) { res.status(404).json({ error: "Draw not found" }); return; }
  if (result.hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  res.json(result);
});

// PATCH /draws/:id — update
router.patch("/:id", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const { title, prizeName, description, animationStyle, logoUrl, accentColor, deadlineAt } = req.body;
  const updates: Partial<typeof drawsTable.$inferInsert> = { updatedAt: new Date() };
  if (title !== undefined) updates.title = title.trim();
  if (prizeName !== undefined) updates.prizeName = prizeName.trim();
  if (description !== undefined) updates.description = description?.trim() || null;
  if (animationStyle !== undefined) updates.animationStyle = animationStyle;
  if (logoUrl !== undefined) updates.logoUrl = logoUrl || null;
  if (accentColor !== undefined) updates.accentColor = accentColor || null;
  if (deadlineAt !== undefined) updates.deadlineAt = deadlineAt ? new Date(deadlineAt) : null;

  await db.update(drawsTable).set(updates).where(eq(drawsTable.id, id));
  const result = await getDrawWithCount(id);
  res.json(result);
});

// DELETE /draws/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  await db.delete(entriesTable).where(eq(entriesTable.drawId, id));
  await db.delete(drawsTable).where(eq(drawsTable.id, id));
  res.status(204).send();
});

// POST /draws/:id/open
router.post("/:id/open", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  await db.update(drawsTable).set({ status: "open", updatedAt: new Date() }).where(eq(drawsTable.id, id));
  const result = await getDrawWithCount(id);
  res.json(result);
});

// POST /draws/:id/close
router.post("/:id/close", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  await db.update(drawsTable).set({ status: "closed", updatedAt: new Date() }).where(eq(drawsTable.id, id));
  const result = await getDrawWithCount(id);
  res.json(result);
});

// POST /draws/:id/run — pick winner
router.post("/:id/run", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }
  if (draw[0].status === "completed") {
    res.status(400).json({ error: "Draw already completed" });
    return;
  }

  const entries = await db.select().from(entriesTable).where(eq(entriesTable.drawId, id));
  if (!entries.length) {
    res.status(400).json({ error: "No entries in this draw" });
    return;
  }

  // Pick a random winner
  const winner = entries[Math.floor(Math.random() * entries.length)];

  await db.update(drawsTable).set({
    status: "completed",
    winnerId: winner.id,
    updatedAt: new Date(),
  }).where(eq(drawsTable.id, id));

  // Send winner email (non-blocking)
  sendWinnerEmail({
    toEmail: winner.userEmail,
    toName: winner.userName,
    drawTitle: draw[0].title,
    prizeName: draw[0].prizeName,
    hostName: draw[0].hostName,
  }).then(async () => {
    await db.update(drawsTable).set({ winnerEmailSent: true }).where(eq(drawsTable.id, id));
  }).catch(() => {
    // Silent failure — email is optional
  });

  const result = await getDrawWithCount(id);
  res.json(result);
});

// POST /draws/:id/reset
router.post("/:id/reset", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  // Clear all entries and reset winner
  await db.delete(entriesTable).where(eq(entriesTable.drawId, id));
  await db.update(drawsTable).set({
    status: "open",
    winnerId: null,
    winnerEmailSent: false,
    updatedAt: new Date(),
  }).where(eq(drawsTable.id, id));

  const result = await getDrawWithCount(id);
  res.json(result);
});

// GET /draws/:id/entries — host only
router.get("/:id/entries", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const entries = await db.select().from(entriesTable)
    .where(eq(entriesTable.drawId, id))
    .orderBy(entriesTable.entryNumber);

  res.json(entries.map(e => ({
    id: e.id,
    drawId: e.drawId,
    userId: e.userId,
    userName: e.userName,
    userEmail: e.userEmail,
    entryNumber: e.entryNumber,
    createdAt: e.createdAt.toISOString(),
  })));
});

// POST /draws/:id/entries — entrant submits entry
router.post("/:id/entries", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].status !== "open") {
    res.status(400).json({ error: "This draw is not accepting entries" });
    return;
  }

  // Check deadline
  if (draw[0].deadlineAt && new Date() > draw[0].deadlineAt) {
    res.status(400).json({ error: "Entry deadline has passed" });
    return;
  }

  // Check duplicate
  const existing = await db.select().from(entriesTable)
    .where(and(eq(entriesTable.drawId, id), eq(entriesTable.userId, userId)))
    .limit(1);
  if (existing.length) {
    res.status(400).json({ error: "You have already entered this draw" });
    return;
  }

  // Get user info from Clerk user profile
  const { name: userName, email: userEmail } = await getClerkUser(userId);

  // Get next entry number
  const lastEntry = await db.select({ entryNumber: entriesTable.entryNumber })
    .from(entriesTable)
    .where(eq(entriesTable.drawId, id))
    .orderBy(sql`${entriesTable.entryNumber} DESC`)
    .limit(1);
  const entryNumber = lastEntry.length ? lastEntry[0].entryNumber + 1 : 1;

  const [entry] = await db.insert(entriesTable).values({
    drawId: id,
    userId,
    userName,
    userEmail,
    entryNumber,
  }).returning();

  res.status(201).json({
    id: entry.id,
    drawId: entry.drawId,
    userId: entry.userId,
    userName: entry.userName,
    userEmail: entry.userEmail,
    entryNumber: entry.entryNumber,
    createdAt: entry.createdAt.toISOString(),
  });
});

// DELETE /draws/:id/entries/:entryId — host removes an entry
router.delete("/:id/entries/:entryId", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  const entryId = parseInt(String(req.params.entryId), 10);
  if (isNaN(id) || isNaN(entryId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const draw = await db.select().from(drawsTable).where(eq(drawsTable.id, id)).limit(1);
  if (!draw.length) { res.status(404).json({ error: "Draw not found" }); return; }
  if (draw[0].hostId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  await db.delete(entriesTable).where(and(eq(entriesTable.id, entryId), eq(entriesTable.drawId, id)));
  res.status(204).send();
});

// GET /draws/:id/my-entry — get current user's entry for a draw
router.get("/:id/my-entry", async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).userId;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const entry = await db.select().from(entriesTable)
    .where(and(eq(entriesTable.drawId, id), eq(entriesTable.userId, userId)))
    .limit(1);

  if (!entry.length) {
    res.json({ entry: null });
    return;
  }

  res.json({
    entry: {
      id: entry[0].id,
      drawId: entry[0].drawId,
      userId: entry[0].userId,
      userName: entry[0].userName,
      userEmail: entry[0].userEmail,
      entryNumber: entry[0].entryNumber,
      createdAt: entry[0].createdAt.toISOString(),
    }
  });
});

export default router;
