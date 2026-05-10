// app/api/backend/settings/timezone-management/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

export async function PUT(req: NextRequest) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const { current_smtp_settings, data_payload } = await req.json();

        const isValid = validateSmtpPayload(data_payload);
        // console.log({ data_payload, isValid });
        if (!isValid) {
            return NextResponse.json(
                { title: "Error!", message: "Invalid SMTP settings payload!", status: 400 },
                { status: 400 }
            );
        }

        const payload: any = {
            ...current_smtp_settings,
            [data_payload.key]: data_payload.value
        };

        const accessToken = auth.token;
        let endpoint = `/api/setting-management/emailing`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        console.log({
            endpoint,
            method: "POST",
            payload,
        });

        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        return NextResponse.json(data, { status: 200 });
    } catch (error: any) {
        console.log('=== ERROR DEBUG ===');
        console.log('Error type:', error?.constructor?.name);
        console.log('Error message:', error?.message);
        if (error.response) {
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
                title: "Error!",
                data: error?.response?.data || {},
                message: error?.response?.data?.error?.message || error?.message,
                status: error?.response?.status || 500
            },
            { status: error?.response?.status || 500 }
        );
    }
};

// validation
const validateSmtpPayload = (payload: any) => {
    const {
        key, value
    } = payload;
    const validKeys = [
        "smtpHost",
        "smtpPort", // number
        "smtpUserName",
        "smtpPassword",
        "smtpDomain",
        "smtpEnableSsl", // boolean
        "smtpUseDefaultCredentials", // boolean
        "defaultFromAddress",
        "defaultFromDisplayName"
    ];

    if (!validKeys.includes(key)) {
        return false;
    }

    // additional validation of value can be added here based on key
    if (key === "smtpPort") {
        if (typeof value !== "number" || value < 0) {
            return false;
        }
    }

    if (key === "smtpEnableSsl" || key === "smtpUseDefaultCredentials") {
        if (typeof value !== "boolean") {
            return false;
        }
    }

    return true;
};