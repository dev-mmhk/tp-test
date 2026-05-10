// 1 min OR 60 secs in milliseconds   = 1 * 60 * 1000
// 1 hr OR 60 mins in milliseconds    = 1 * 60 * 60 * 1000
// 1 day OR 24 hrs in milliseconds    = 1 * 24 * 60 * 60 * 1000
// 1 week OR 7 days in milliseconds   = 1 * 7 * 60 * 60 * 1000
// import { generalizeData } from "./utils/services/generalization/generalizeData";
// import { getGrantedPolicies } from "./utils/services/auth/accountService";
// import { layout_left_side_menu } from "./constants/menu";

import { NextRequest, NextResponse } from "next/server";
import { decodeJwt, jwtVerify, createRemoteJWKSet } from "jose";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { generalizeData } from "./utils/services/generalization/generalizeData";
import { logoutAuth } from "./utils/services/auth/requireAuth";

/* ===================== CONFIG ===================== */
const BASE_REFRESH_BUFFER = 70; // seconds
const JITTER_MAX = 30; // adds 0–30 sec

/* ===================== HELPERS ===================== */

async function clearCookies(req: NextRequest, res: NextResponse) {
    req.cookies.getAll().forEach((c) => {
        res.cookies.set(c.name, "", {
            path: "/",
            maxAge: 0,
        });
    });
    const data = await logoutAuth("Proxy");
    console.log("Logout Response: ", { data });
    // if (req.cookies.getAll()?.length) {
    // }
}

function nowUnix(): number {
    return Math.floor(Date.now() / 1000);
}

function shouldRefresh(exp?: number): boolean {
    if (!exp) return true;

    const jitter = Math.floor(Math.random() * JITTER_MAX);
    const buffer = BASE_REFRESH_BUFFER + jitter;

    return exp - nowUnix() <= buffer;
}

/* ===================== REFRESH ===================== */
export async function refreshTokens(refreshToken: string, tenant?: string) {
    try {
        const payload = new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: refreshToken,
            client_id: process.env.NEXT_AUTH_CLIENT_ID!,
            client_secret: process.env.NEXT_AUTH_CLIENT_SECRET!,
            scope: "openid TrueParser profile email roles offline_access",
        });

        const headers: Record<string, string> = {
            "Content-Type": "application/x-www-form-urlencoded",
        };

        if (tenant) headers["__tenant"] = tenant;

        const { data } = await TrueParserApi.post("/connect/token", payload, {
            headers,
        });

        return data;
    } catch (err: any) {
        console.log("Refresh Error");
        return null;
    }
}

/* ===================== Get domain url ===================== */
export const normalizeUrl = (url: string): string => {
    try {
        const parsed = new URL(url);
        return parsed.origin;
    } catch {
        return url.replace(/\/+$/, "");
    }
};

/* ===================== PROXY ===================== */

export async function proxy(req: NextRequest) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store");

    try {
        const pathname = req.nextUrl.pathname;
        const isSigninPage = pathname.startsWith("/signin");

        const accessToken = req.cookies.get("accessToken")?.value;
        const refreshToken = req.cookies.get("refreshToken")?.value;
        const tenantName = req.cookies.get("tenantName")?.value;
        const decoded: any = accessToken ? decodeJwt(accessToken) : null;

        if (!refreshToken) {
            const res = NextResponse.redirect(new URL("/signin", req.url));
            clearCookies(req, res);
            return res;
        }

        if (generalizeData(decoded, "tenant_id") && !tenantName) {
            const res = NextResponse.redirect(new URL("/signin", req.url));
            clearCookies(req, res);
            return res;
        }

        const EXPECTED_ISSUER = process.env.NEXT_API_URL;
        // console.log({ decoded, accessToken });
        if (decoded?.iss && normalizeUrl(decoded?.iss) !== EXPECTED_ISSUER) {
            const res = NextResponse.redirect(new URL("/signin", req.url));
            clearCookies(req, res);
            return res;
        }

        if (!decoded?.exp || shouldRefresh(decoded.exp)) {

            const newTokens = await refreshTokens(refreshToken, tenantName);

            if (!newTokens?.access_token) {
                const res = NextResponse.redirect(new URL("/signin", req.url));
                clearCookies(req, res);
                return res;
            }

            const newDecoded: any = decodeJwt(newTokens.access_token);

            response.cookies.set("accessToken", newTokens.access_token, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                path: "/",
                expires: new Date(newDecoded.exp * 1000),
            });

            if (newTokens.refresh_token) {
                response.cookies.set("refreshToken", newTokens.refresh_token, {
                    httpOnly: true,
                    secure: true,
                    sameSite: "lax",
                    path: "/",
                });
            }

            return response;
        }

        if (!decoded?.iss || normalizeUrl(decoded?.iss) !== EXPECTED_ISSUER) {
            const res = NextResponse.redirect(new URL("/signin", req.url));
            clearCookies(req, res);
            return res;
        }
        if (isSigninPage && accessToken) {
            return NextResponse.redirect(new URL("/", req.url));
        }

        return response;

    } catch (error: any) {
        console.log('=== Proxy - ERROR DEBUG ===');
        // console.log('Error type:', error?.constructor?.name);
        // console.log('Error message:', error?.message);
        // if (error?.response) {
        //     console.log('Response status:', error?.response?.status);
        //     console.log('Response headers:', error?.response?.headers);
        //     console.log('Response data:', error?.response?.data);
        //     console.log('Response config:', {
        //         url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
        //     });
        // }
        // console.log('==================');

        const res = NextResponse.redirect(new URL("/signin", req.url));
        clearCookies(req, res);
        return res;
    }
}

export const config = {
    matcher: [
        //all protected page should be added here//
        "/api/backend/:path*",
        // === main app paths ====
        "/", // redirect to /dashboard
        "/license-regions",
        "/applications", "/applications/:id", "/applications/:id/plans", "/applications/:id/permissions", "/applications/:id/storage-provider",
        "/parsing-instances", "/parsing-instances/:id",
        // === settings app paths ====
        "/settings", "/settings/users", "/settings/tenants",
        "/settings/roles-and-permissions", "/settings/roles-and-permissions/:role_id",
        "/settings/plans", "/settings/plans/:id",
        "/settings/billing-address",
        // === Customize Profile ===
        "/profile"
    ],

};


// POST:  /api/app/host-application/host-application