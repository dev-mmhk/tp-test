import { api_url } from './../../../../../utils/server';
// app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from "next/server";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { getCompanyNameErrorMessage, getEmailErrorMessage, getUserNameErrorMessage, validatePassword } from "@/utils/services/auth/accountService";

export async function getAuthToken() {
    const url = `${api_url}/connect/token`;

    try {
        const params: any = {
            grant_type: "client_credentials",
            client_id: process.env.NEXT_AUTH_CLIENT_ID!,
            client_secret: process.env.NEXT_AUTH_CLIENT_SECRET!,
            scope: "TrueParserCore TrueParser.API",
        };
        console.log({ params });

        const body = new URLSearchParams(params);

        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "X-Forwarded-Proto": "https",
            },
            body,
        });

        // ===== HTTP STATUS ERROR BLOCK =====
        if (!res.ok) {
            let errorText = "";

            try {
                // TrueParser Identity returns JSON errors too
                const errJson = await res.json();
                errorText =
                    errJson.error_description ||
                    errJson.error ||
                    JSON.stringify(errJson);
            } catch {
                // fallback if not JSON
                errorText = await res.text();
            }

            throw new Error(
                `Token request failed (${res.status}): ${errorText}`
            );
        }

        // ===== PARSE JSON SAFELY =====
        let data: any;
        try {
            data = await res.json();
        } catch (jsonErr) {
            throw new Error("Failed to parse token response JSON");
        }

        console.log("TOKEN RESPONSE:", data);

        // ===== VALIDATE TOKEN EXISTS =====
        if (!data?.access_token) {
            throw new Error(
                "Token response is missing access_token. Server returned: " +
                JSON.stringify(data)
            );
        }

        return data;

    } catch (err: any) {
        // ===== NETWORK / CODE ERRORS =====
        console.error("getAuthToken ERROR:", err.message);

        throw new Error(
            "getAuthToken failed: " + (err?.message || "Unknown error")
        );
    }
}

export async function POST(req: NextRequest) {
    const { objectPayload }: any = await req.json();

    try {
        const { email, password, companyName } = objectPayload || {};

        // ======== VALIDATIONS ================
        const isInvalidEmail = getEmailErrorMessage(email);
        if (isInvalidEmail) {
            return NextResponse.json({
                isInvalidEmail: true,
                title: "Signup failed!",
                message: isInvalidEmail,
                status: 401
            }, { status: 401 });
        }

        const isInvalidCompanyName = getCompanyNameErrorMessage(companyName);
        if (isInvalidCompanyName) {
            return NextResponse.json({
                isInvalidCompanyName: true,
                title: "Signup failed!",
                message: isInvalidCompanyName,
                status: 401
            }, { status: 401 });
        }

        const isValidPassword = validatePassword(password);
        if (!isValidPassword) {
            return NextResponse.json({
                isInValidPassword: true,
                title: "Signup failed!",
                message: "Password is invalid",
                status: 401
            }, { status: 401 });
        }

        const endpoint = "/api/app/custom-tenant/tenant";

        // const url = `${api_url}/api/app/custom-tenant/tenant`;
        const payload = {
            adminEmailAddress: email,
            adminPassword: password,
            name: companyName,
        };
        // console.log({ payload });

        const { data, status }: any = await TrueParserApi.post(
            endpoint,
            payload,
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );
        console.log({ data, status });

        if (status !== 200) {
            return NextResponse.json({ title: "Signup failed!", message: "Something wrong", status }, { status });
        }

        return NextResponse.json({ data }, { status });

    } catch (error: any) {
        // console.log({ error });

        return NextResponse.json(
            {
                title: "Signup failed!",
                message: error?.response?.data?.error?.message || error?.message,
                status: error?.response?.status || 500
            },
            { status: error?.response?.status || 500 }
        );
    }
}




