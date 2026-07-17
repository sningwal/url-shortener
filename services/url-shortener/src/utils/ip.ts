import { Request } from "express";

export function getClientIp(req: Request): string {
    const forwarded = req.headers["x-forwarded-for"];

    if (forwarded) {
        return (
            typeof forwarded === "string" ? forwarded : forwarded[0]).split(",")[0].trim();
    }
    return req.ip || req.socket.remoteAddress || "unknown";
}