// app/api/auth/account-setup/route.ts
import { NextRequest, NextResponse } from "next/server";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { getEmailErrorMessage, getUserNameErrorMessage, validatePassword } from "@/utils/services/auth/accountService";

export async function POST(req: NextRequest) {
    const data_payload: any = await req.json();
    try {
        const { token, userName, tenantName, email, password, confirmPassword } = data_payload || {};

        if (!token) {
            return NextResponse.json(
                {
                    isInvalidUserName: true, error: "Invalid credentials",
                    error_message: "Invitation token is required!"
                },
                { status: 401 }
            );
        }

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

        // const isInvalidCompanyName = getCompanyNameErrorMessage(companyName);
        // if (isInvalidCompanyName) {
        //     return NextResponse.json(
        //         {
        //             isInvalidCompanyName: true, error: "Invalid credentials",
        //             error_message: isInvalidCompanyName || "Please enter a valid email"
        //         },
        //         { status: 401 }
        //     );
        // }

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

        const token_validation_endpoint = "/api/app/user-invitation/validate-invitation-token";
        const token_validation_payload = { token: token }
        let headers: any = {
            "Content-Type": "application/json",
        }
        if (tenantName) {
            headers["__tenant"] = tenantName;
        }
        const {
            data: token_validation_data,
            status: token_validation_status
        }: any = await TrueParserApi.post(token_validation_endpoint, token_validation_payload,
            {
                headers: headers
            }
        );

        if (token_validation_status) {
            const payload = { token, userName, tenantName, email, password, confirmPassword };
            console.log({ token_validation_endpoint, headers, token_validation_payload, token_validation_data, token_validation_status });
            if (token_validation_data?.isValid) {
                const endpoint = "/api/app/custom-account/register-with-invitation";
                const { data, status }: any = await TrueParserApi.post(endpoint, payload, { headers });
                console.log("========== api call end =========", { status, endpoint });

                // const response = NextResponse.json({ success: true, data, status });
                return NextResponse.json(data, { status: 200 });
            }
            return NextResponse.json(
                { message: token_validation_data?.errorMessage, title: "Account setup failed", status: 400 },
                { status: 400 }
            );
        }

        throw Error("Server error. Something went wrong.")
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
        // // You can customize the error response as needed
        return NextResponse.json(
            {
                title: "Account Setup Failed!",
                data: error?.response?.data || {},
                message: error?.response?.data?.error?.message || error?.message,
                status: error?.response?.status || 500
            },
            { status: error?.response?.status || 500 }
        );
    }
}