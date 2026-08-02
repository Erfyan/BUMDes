import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import newsRouter from "./news";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(newsRouter);
router.use(uploadRouter);

export default router;
