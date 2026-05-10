// app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { getEmailErrorMessage, validatePassword } from "@/utils/services/auth/accountService";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // ======== VALIDATIONS ================
        const isInvalidEmail = getEmailErrorMessage(body?.email);
        if (isInvalidEmail) {
            return NextResponse.json({
                isInvalidEmail: true,
                title: "Bad Request!",
                message: isInvalidEmail,
                status: 401
            }, { status: 401 });
        }

        const payload: any = {
            email: body?.email,
        };

        const endpoint = `/api/app/custom-account/send-custom-password-reset-code`;
        const headers: any = {
            "Content-Type": "application/json",
        };

        if (body?.tenantName) {
            headers["__tenant"] = body.tenantName;
        }

        console.log({
            endpoint, method: "POST",
            payload, headers
        });

        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        // console.log({ data });
        console.log("======== api-call-end =======", { status });

        return NextResponse.json(
            data,
            { status: status || 200 }
        );
    } catch (error: any) {
        // === ERROR LOGGING ===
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
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();

        // ======== VALIDATIONS ================
        const isValidPassword = validatePassword(body?.password);
        if (!isValidPassword) {
            return NextResponse.json({
                isInValidPassword: true,
                title: "Signup failed!",
                message: "Password is invalid",
                status: 401
            }, { status: 401 });
        }

        const { userId, token, password } = body;
        console.log({ body });

        if (!userId || !token || !password) {
            return NextResponse.json({
                isInValidPassword: true,
                title: "Forbidden",
                message: "Access Denied",
                status: 403
            }, { status: 403 });
        }

        // const isInvalidEmail = getEmailErrorMessage(body?.email);
        // if (isInvalidEmail) {
        //     return NextResponse.json({
        //         isInvalidEmail: true,
        //         title: "Bad Request!",
        //         message: isInvalidEmail,
        //         status: 401
        //     }, { status: 401 });
        // }

        const payload: any = {
            // email: email,
            userId: userId,
            resetToken: token,
            password: password,
        };

        const endpoint = `/api/app/custom-account/reset-password`;
        const headers: any = {
            "Content-Type": "application/json",
        };

        if (body?.tenantName || body?.companyName) {
            headers["__tenant"] = body.tenantName || body?.companyName;
        }

        console.log({
            endpoint, method: "POST",
            payload, headers
        });

        const { data } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        // console.log({ data });
        console.log("======== api-call-end =======", { data });
        return NextResponse.json(data, { status: 200 });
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
        console.log('======================');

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
}
