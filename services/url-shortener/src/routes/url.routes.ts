import { Router } from "express";
import * as urlController from "../controllers/url.controller";
import {validateBody, validateParams} from "../middlewares/validate";
import {shortenReqSchema, slugSchema} from "../validation-rules/validation-rules";

const router = Router();

router.post("/shorten",validateBody(shortenReqSchema), urlController.shortenLink);
router.get("/:slug",validateParams(slugSchema), urlController.redirectLink);

export default router;