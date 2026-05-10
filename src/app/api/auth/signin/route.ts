// app/api/auth/signin/route.ts
import { NextRequest, NextResponse } from "next/server";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { decodeJwt } from "jose";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { payload } = body || {};
        const { username_or_email, password, companyName } = payload || {};

        const endpoint = `/connect/token`;
        const dataPayload = new URLSearchParams({
            grant_type: "password",
            username: username_or_email,
            password: password,
            client_id: process.env.NEXT_AUTH_CLIENT_ID!,
            client_secret: process.env.NEXT_AUTH_CLIENT_SECRET!,
            scope: "openid TrueParser profile email roles offline_access",
        });
        const headers: any = {
            "Content-Type": "application/x-www-form-urlencoded",
        };
        if (companyName) {
            headers["__tenant"] = companyName; // or tenant id
        }

        // console.log({ headers, payload: dataPayload, endpoint });

        const { data, status } = await TrueParserApi.post(
            endpoint,
            dataPayload,
            { headers: headers }
        );

        // console.log({ data });
        const access_token = data?.access_token;
        const user_info = decodeJwt(access_token);
        console.log({ user_info });

        if (status !== 200 || !data?.access_token) {
            return NextResponse.json(
                {
                    title: "Signin failed!",
                    message: "Please check your email and password and try again.",
                    status
                },
                { status: status }
            );
        }

        /* =======================
           COOKIE EXPIRY HANDLING
        ======================= */
        const response = NextResponse.json({ user_info: user_info }, { status: 200 });
        // return response;

        const now = Date.now();
        const accessTokenExpires = now + (Number(user_info?.exp) * 1000); // in milliseconds
        // const refreshTokenExpires = now + 24 * 60 * 60 * 1000; // 24 * 60 * 60 day (1 day example)
        // const accessExpires = now + (data?.expires_in || (60 * 60)) * 1000; // in milliseconds
        // const refreshExpires = now + 24 * (data?.expires_in || (60 * 60)) * 1000; // 5 mins, 24 * 60 * 60 day (1 day example)


        /* =======================
           SECURE COOKIES
        ======================= */

        response.cookies.set("accessToken", data?.access_token, {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            expires: new Date(accessTokenExpires),
        });

        response.cookies.set("refreshToken", data?.refresh_token, {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
        });

        if (companyName) {
            response.cookies.set("tenantName", companyName, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                path: "/",
            });
        }

        // tokenReceivedAt as lastIntrospectAt cookie
        // response.cookies.set("tokenReceivedAt", now.toString(), {
        //     httpOnly: true,
        //     secure: true,
        // });

        return response;
    } catch (error: any) {
        // === ERROR LOGGING ===         
        console.log('=== ERROR DEBUG ===');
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

        return NextResponse.json(
            {
                title: "Signin failed!",
                message: error?.response?.data?.error_description ||
                    error?.response?.data?.error?.message ||
                    error?.message,
                status: error?.response?.status || 500,
            },
            { status: error?.response?.status || 500 }
        );
    }
}

