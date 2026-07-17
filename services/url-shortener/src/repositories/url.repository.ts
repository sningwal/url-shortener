import { ShortnerUrlModel } from "../models/shortenurl.model";

export async function create(data: any) {
    return ShortnerUrlModel.create(data);
}

export async function findBySlug(slug: string) {
    return ShortnerUrlModel.findOne({ slug });
}