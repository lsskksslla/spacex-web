import { Router, type IRouter } from "express";
import healthRouter from "./health.ts";
import spacxRouter from "./spacx.ts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(spacxRouter);

export default router;
