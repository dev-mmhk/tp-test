// lib/auth.ts
// import { access } from "fs";
import { refreshTokens } from "@/proxy";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { cookies } from "next/headers";
// class HttpError extends Error {
//     status: number;

//     constructor(message: string, status: number) {
//         super(message);
//         this.status = status;
//     }
// }

export async function getParserInstanceAuth(parserInstanceId: string, accessToken: string) {
    try {
        const cookieStore = cookies();

        // httpOnly cookie automatically accessible here
        // const accessToken = (await cookieStore).get("accessToken")?.value;
        const parserInstanceToken = (await cookieStore).get(`parser_instance_access_token_${parserInstanceId}`)?.value;
        const tenantName = (await cookieStore).get("tenantName")?.value;
        console.log({
            parser_instance_token_key: `parser_instance_access_token_${parserInstanceId}`,
            parserInstanceToken
        });
        if (!parserInstanceToken) {
            let endpoint = `/api/app/parsing-instance/${parserInstanceId}/credentials`; // GET: /api/app/parsing-instance/{id}/credentials
            const headers: any = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`,
            };
            if (tenantName) {
                headers["__tenant"] = tenantName;
            }

            const { data: credentialData, status: credentialStatus } = await TrueParserApi.get(
                endpoint,
                { headers: headers }
            );
            if (credentialStatus === 200) {
                const connect_payload: any = new URLSearchParams({
                    grant_type: "client_credentials",
                    client_id: credentialData?.clientId,
                    client_secret: credentialData?.clientSecret,
                    scope: "TrueParser.API",
                });

                const connect_headers: Record<string, string> = {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "__tenant": tenantName || "",
                };
                const { data: tokenData } = await TrueParserApi.post("/connect/token", connect_payload, {
                    headers: connect_headers,
                });
                // call new parser instance token endpoint to get token for the specific parser instance
                // console.log({ tokenData });

                if (tokenData?.access_token) {
                    return {
                        ok: true,
                        ...tokenData,
                        accessToken: tokenData?.access_token,
                        status: 200,
                    };
                }
            }
            throw {
                ok: false,
                error: "Not authenticated. Token missing.",
                status: 200
            };
        }

        return {
            ok: true,
            accessToken: parserInstanceToken,
            status: 200,
        };

    } catch (err: any) {
        // console.log({ error: err });

        return {
            ok: false,
            accessToken: null,
            status: 200
        };
    }
}

export async function requireAuth() {
    try {
        const cookieStore = cookies();

        // httpOnly cookie automatically accessible here
        const accessToken = (await cookieStore).get("accessToken")?.value;
        const tenantName = (await cookieStore).get("tenantName")?.value;
        const refreshToken = (await cookieStore).get("refreshToken")?.value;
        if (!accessToken) {
            const newTokens = await refreshTokens(refreshToken || "", tenantName);
            if (newTokens?.access_token) {
                return {
                    ok: true,
                    token: newTokens?.access_token,
                    tenantName: tenantName || null,
                    status: 200,
                };
            }

            return {
                ok: false,
                error: "Not authenticated. Token missing.",
                status: 401
            };
        }

        return {
            ok: true,
            token: accessToken,
            tenantName: tenantName || null,
            status: 200,
        };

    } catch (err: any) {
        return {
            ok: false,
            status: 500
        };
    }
}

export async function logoutAuth(from?: string) {
    try {
        // const cookieStore = cookies();
        // const accessToken = (await cookieStore).get("accessToken")?.value;
        // const tenantName = (await cookieStore).get("tenantName")?.value;
        const headers: Record<string, string> = {
            "Content-Type": "application/x-www-form-urlencoded",
            // "Authorization": `Bearer ${accessToken}`,
        };

        // if (tenantName) headers["__tenant"] = tenantName;
        // console.log({
        //     endpoint: "/connect/endsession",
        //     method: "GET",
        //     headers: headers
        // });

        const { data } = await TrueParserApi.get("/connect/endsession", { headers });
        console.log({
            from: from,
            endpoint: "/connect/endsession",
            method: "GET",
            headers: headers
        });
        return { data: data || true, status: 200 };
    } catch (error: any) {
        console.log("======== Error Logout Debug ========");
        console.log('Error type:', error?.constructor?.name);
        console.log('Error message:', error?.message);
        if (error?.response) {
            console.log('Response status:', error?.response?.status);
            console.log('Response headers:', error?.response?.headers);
            console.log('Response data:', error?.response?.data);
            console.log('Response config:', {
                url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
            });
        }
        console.log('==================');

        return { data: false, status: 500 };
    }
}
