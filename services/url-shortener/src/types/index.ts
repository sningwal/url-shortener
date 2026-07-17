export interface ShortenReq {
  original_url: string;
  slug?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  user_id?: string;
  is_active?: boolean;
}

export interface RedirectReq {
  device: DeviceStruct;
  isUnique: boolean;
  referrer: string;
  utm_parameters: UTMReq;
}

export interface DeviceStruct {
  userAgent: string;
  deviceType: string;
  language: string;
  platform: string;
  screenResolution: string;
  timezone: string;
}
export interface UTMReq {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
}

export interface RedirectResponse {
  original_url: string;
}