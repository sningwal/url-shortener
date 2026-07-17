import { redis } from "../config/redis";

const URL_PREFIX = "url:";
const NOT_FOUND = "__NOT_FOUND__";

interface CachedShortLink {
    originalUrl: string;
    shortLinkId: string;
}

export class CacheService {
    static async get(shortCode: string): Promise<CachedShortLink | null> {
        const value = await redis.get(URL_PREFIX + shortCode);

        if (!value) return null;

        return JSON.parse(value) as CachedShortLink;
    }

    static async set(
        shortCode: string,
        value: CachedShortLink,
        ttl = 60 * 60 * 24
    ) {
        await redis.set(
            URL_PREFIX + shortCode,
            JSON.stringify(value),
            "EX",
            ttl
        );
    }

    static async setNotFound(shortCode: string) {
        await redis.set(
            URL_PREFIX + shortCode,
            NOT_FOUND,
            "EX",
            60
        );
    }

    static async del(shortCode: string) {
        await redis.del(URL_PREFIX + shortCode);
    }
}