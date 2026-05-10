// app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from "next/server";
// import axios from "axios";
// import { api_url } from "@/utils/server";
import { log } from "console";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { getCompanyNameErrorMessage, getEmailErrorMessage, getUserNameErrorMessage, validatePassword } from "@/utils/services/auth/accountService";

export async function POST(req: NextRequest) {
    const { payload }: any = await req.json();
    try {
        const { userName, email, password, companyEmail, flag } = payload || {};
        // console.log({ payload });
        const isInvalidUserName = getUserNameErrorMessage(userName);
        if (isInvalidUserName) {
            return NextResponse.json(
                {
                    isInvalidUserName: true, error: "Invalid credentials",
                    error_message: isInvalidUserName || "Please enter a valid email"
                },
                { status: 401 }
            );
        }

        const isInvalidEmail = getEmailErrorMessage(email);
        if (isInvalidEmail) {
            return NextResponse.json(
                {
                    isInvalidEmail: true, error: "Invalid credentials",
                    error_message: isInvalidEmail || "Please enter a valid email"
                },
                { status: 401 }
            );
        }

        const isInvalidCompanyName = getCompanyNameErrorMessage(companyEmail);
        if (isInvalidCompanyName) {
            return NextResponse.json(
                {
                    isInvalidCompanyName: true, error: "Invalid credentials",
                    error_message: isInvalidCompanyName || "Please enter a valid email"
                },
                { status: 401 }
            );
        }

        const isValidPassword = validatePassword(password);
        if (!isValidPassword) {
            return NextResponse.json(
                {
                    isInValidPassword: true, error: "Invalid credentials",
                    error_message: "Password is invalid"
                },
                { status: 401 }
            );
        }

        const endpoint = flag === "set up" ? "/api/setup-account" : "/api/account/register";
        const { data, status }: any = await TrueParserApi.post(endpoint, payload);

        log({ data, status });
        if (status !== 200) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        const response = NextResponse.json({ success: true, data, status });

        return response;

    } catch (error: any) {
        // console.error("Signin error:", error?.response?.data || error.message);
        // // ==== testing purpose only ====
        // const response = NextResponse.json({ success: true, data: { tenantId: "123" }, status: 200 });

        // response.cookies.set("tenantId",
        //     payload?.email || "test-tenant-id",
        //     { httpOnly: true, secure: true }
        // );

        // return response;

        // ==== testing purpose only ====
        // // You can customize the error response as needed
        return NextResponse.json(
            { error: "Signin failed", error_message: error?.response?.data || error?.message },
            { status: error?.response?.status || 500 }
        );
    }
}

