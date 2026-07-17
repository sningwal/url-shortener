import { AnyZodObject } from "zod";
import { Request, Response, NextFunction } from "express";

export const validateBody =
  (schema: AnyZodObject) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body); // runtime validation + type safety
      next();
    } catch (error) {
      next(error); // handled by global error handler
    }
  };

export const validateParams =
    (schema: AnyZodObject) =>
        (req: Request, res: Response, next: NextFunction) => {
            try {
                req.params = schema.parse(req.params);
                next();
            } catch (error) {
                next(error);
            }
        };