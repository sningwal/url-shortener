import { CacheService } from "./cache.service";
import * as urlRepository from "../repositories/url.repository";
import {clickEventPublisher} from "./click-event.publisher.service";

import {
    RedirectReq,
    RedirectResponse,
    ShortenReq,
} from "../types";

import { generateRandomString } from "../utils/generate.slug";
import {
    urlRedirectCounter,
    urlShortenCounter,
} from "../observability/metrics/metrics";

export async function shorten(data: ShortenReq) {

    const slug = data.slug ?? generateRandomString(6);

    await urlRepository.create({
        ...data,
        slug,
    });

    urlShortenCounter.inc({ status: "success" });

    return {
        short_url: slug,
    };
}

export async function redirect(
    slug: string,
    data: RedirectReq,
    ip: string
): Promise<RedirectResponse> {

    const cached = await CacheService.get(slug);

    if (cached) {
        // Publish analytics event
        await clickEventPublisher.publish({
            shortLinkId: cached?.shortLinkId,
            ip,
            data,
        });
        urlRedirectCounter.inc({ status: "success" });
        return {
            original_url: cached?.originalUrl,
        };
    }

    const link = await urlRepository.findBySlug(slug);

    if (!link) {
        await CacheService.setNotFound(slug);
        urlRedirectCounter.inc({ status: "not_found" });
        throw new Error("Link not found");
    }

    if (!link.is_active) {
        urlRedirectCounter.inc({ status: "inactive" });
    }

    urlRedirectCounter.inc({ status: "success" });

    // Publish analytics event
    await clickEventPublisher.publish({
        shortLinkId: link._id.toString(),
        ip,
        data,
    });

    await CacheService.set(
        slug,
        {
            originalUrl: link.original_url,
            shortLinkId: link._id.toString(),
        }
    );

    return {
        original_url: link.original_url,
    };
}