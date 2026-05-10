// app/api/backend/identity-profile/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
// import { getEmailErrorMessage, validatePassword } from "@/utils/services/auth/accountService";

// Find profile data
export async function GET(req: NextRequest) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());

        const accessToken = auth.token;
        let endpoint = `/api/account/my-profile`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({
            endpoint,
            method: "GET",
        });

        const { data, status } = await TrueParserApi.get(
            endpoint,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200 || status === 204) {
        // }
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

// Change profile
export async function PUT(req: NextRequest) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());
        const body = await req.json();
        // const validationError = validatePutPayload(body);

        // if (validationError) {
        //     return NextResponse.json(
        //         validationError,
        //         { status: 400 }
        //     );
        // }
        const { userName, name, surname, email, phoneNumber } = body;

        const payload: any = {
            userName: userName,
            name: name || "",
            surname: surname || "",
            email: email || "",
            phoneNumber: phoneNumber || "",
        };

        const accessToken = auth.token;
        let endpoint = `/api/account/my-profile`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({
            endpoint,
            payload,
            method: "PUT",
        });

        const { data, status } = await TrueParserApi.put(
            endpoint,
            payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200 || status === 204) {
        // }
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

// Change password
export async function POST(req: NextRequest) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const body = await req.json();
        // const validationError = validatePostPayload(body);

        // if (validationError) {
        //     return NextResponse.json(
        //         validationError,
        //         { status: 400 }
        //     );
        // }

        const payload: any = {
            currentPassword: body?.currentPassword || "",
            newPassword: body?.newPassword || ""
        };

        const accessToken = auth.token;

        const endpoint = `/api/account/my-profile/change-password`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({
            endpoint,
            payload,
            method: "POST",
        });
        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200 || status === 204) {
        // }
        return NextResponse.json(data, { status: 200 });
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
        } else if (error.request) {
            console.log('No response received');
            console.log('Request details:', error.request);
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

// function validatePutPayload(body: any) {
//     const { userName, name, surname, email, key } = body;

//     if (!userName) {
//         return {
//             title: "Error!",
//             message: "Invalid Request",
//         };
//     }

//     if (key === "name" && !name?.trim()) {
//         return {
//             title: "Error!",
//             message: "First name is required!",
//         };
//     }

//     if (key === "surname" && !surname?.trim()) {
//         return {
//             title: "Error!",
//             message: "Last name is required!",
//         };
//     }

//     if (key === "email") {
//         const emailError = getEmailErrorMessage(email);
//         if (emailError) {
//             return {
//                 title: "Error!",
//                 message: emailError,
//             };
//         }
//     }

//     return null; // ✅ valid
// }

// function validatePostPayload(body: any) {
//     const { currentPassword, newPassword } = body;
//     if (!currentPassword || !newPassword) {
//         return {
//             title: "Error!",
//             message: "Current password and new password are required!",
//         };
//     }

//     const isValidPassword = validatePassword(newPassword);
//     if (!isValidPassword) {
//         return NextResponse.json(
//             {
//                 title: "Error!",
//                 message: "New password is invalid",
//             },
//             { status: 400 }
//         );
//     }
//     return null; // ✅ valid
// }