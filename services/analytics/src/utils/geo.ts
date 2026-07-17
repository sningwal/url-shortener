import maxmind, { Reader } from "maxmind";
import path from "path";
import logger from "./logger";

let lookup: Reader<any> | null = null;

export interface GeoLocation {
    country: string;
    countryCode: string;
    region: string;
    city: string;
    timezone: string;
}

export async function initializeGeoDB(): Promise<void> {
    if (lookup) return;

    const dbPath = path.join(
        process.cwd(),
        "src",
        "resources",
        "GeoLite2-City.mmdb"
    );

    lookup = await maxmind.open(dbPath);
}

export function getGeoLocation(ip: string): GeoLocation {
    if (!lookup) {
        throw new Error("GeoLite database not initialized");
    }

    const result = lookup.get(ip);

    return {
        country: result?.country?.names?.en ?? "Unknown",
        countryCode: result?.country?.iso_code ?? "Unknown",
        region: result?.subdivisions?.[0]?.names?.en ?? "Unknown",
        city: result?.city?.names?.en ?? "Unknown",
        timezone: result?.location?.time_zone ?? "Unknown",
    };
}