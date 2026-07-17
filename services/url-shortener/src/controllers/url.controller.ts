import { Request, Response } from "express";
import * as urlService from "../services/url.service";
import { getClientIp } from "../utils/ip";


export const shortenLink = async (req: Request, res: Response) => {
    const response = await urlService.shorten(req.body);
    res.status(201).json(response);
    return;
};

export const redirectLink = async (req: Request, res: Response) => {

    const response = await urlService.redirect(
        req.params.slug,
        req.body,
        getClientIp(req)
    );
    res.redirect(302, response?.original_url);
    return;
};