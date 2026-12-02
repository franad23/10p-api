import { Router } from "express";
import { pushControllers } from "../controllers/push.controller";
import { verifyToken } from "../middleware/jwt";

const pushRouter = Router();

pushRouter.get("/public-key", pushControllers.getPublicKey);
pushRouter.post("/subscribe", verifyToken, pushControllers.subscribe);
pushRouter.get("/test", pushControllers.sendTest);
pushRouter.post("/unsubscribe", verifyToken, pushControllers.unsubscribe);

export { pushRouter };
