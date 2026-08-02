import { Router, type IRouter } from "express";
import { asc, eq } from "drizzle-orm";
import { db, newsTable } from "@workspace/db";
import {
  CreateNewsBody,
  CreateNewsResponse,
  DeleteNewsParams,
  ListNewsResponse,
  UpdateNewsBody,
  UpdateNewsParams,
  UpdateNewsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function toApiNews(item: typeof newsTable.$inferSelect) {
  return {
    id: item.id,
    title: item.title,
    date: item.date,
    excerpt: item.excerpt,
    image: item.image,
    category: item.category,
  };
}

router.get("/news", async (_req, res): Promise<void> => {
  const news = await db.select().from(newsTable).orderBy(asc(newsTable.id));
  res.json(ListNewsResponse.parse(news.map(toApiNews)));
});

router.post("/news", async (req, res): Promise<void> => {
  const parsed = CreateNewsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.insert(newsTable).values(parsed.data).returning();
  res.status(201).json(CreateNewsResponse.parse(toApiNews(item)));
});

router.patch("/news/:id", async (req, res): Promise<void> => {
  const params = UpdateNewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateNewsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db
    .update(newsTable)
    .set(parsed.data)
    .where(eq(newsTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "News not found" });
    return;
  }

  res.json(UpdateNewsResponse.parse(toApiNews(item)));
});

router.delete("/news/:id", async (req, res): Promise<void> => {
  const params = DeleteNewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .delete(newsTable)
    .where(eq(newsTable.id, params.data.id))
    .returning({ id: newsTable.id });

  if (!item) {
    res.status(404).json({ error: "News not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;