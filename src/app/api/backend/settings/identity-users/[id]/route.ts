// app/api/backend/settings/identity-users/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status || 401 }
            );
        }

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());
        const payload = await req.json();
        const { id } = await params; // ✅ REQUIRED
        // console.log({ id, payload });

        const accessToken = auth.token;

        let endpoint = `/api/identity/users/${id}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        if ("roleNames" in payload) {
            if (payload?.roleNames?.length) {
                endpoint += "/roles";
            } else {
                return NextResponse.json(
                    { message: "Invalid Request" },
                    { status: 500 }
                );
            }
        } else if ("isActive" in payload && "userName" in payload && "email" in payload) {
            if (!payload?.userName || !payload?.email) {
                return NextResponse.json(
                    { message: "Invalid Request" },
                    { status: 500 }
                );
            }
        }
        console.log({ endpoint, headers, method: "PUT", payload });
        // return NextResponse.json(
        //     { message: "Invalid Request" },
        //     { status: 500 }
        // );
        const { data, status } = await TrueParserApi.put(
            endpoint,
            payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        if ("roleNames" in payload) {
            console.log({
                endpoint: "/api/account/dynamic-claims/refresh",
                // headers,
                method: "POST",
                payload: null
            });
            const { data: account_refresh_data, status: account_refresh_status } = await TrueParserApi.post(
                "/api/account/dynamic-claims/refresh",
                null,
                { headers: headers }
            );
            console.log({ account_refresh_data, account_refresh_status });
            console.log("======== api-call-end =======", { status });
        }
        return NextResponse.json(data, { status: 200 });
        // if (status === 200 || status === 204) {
        //     // console.log({ data });
        // }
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

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status || 401 }
            );
        }

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());
        const payload = await req.json();
        const { id } = await params; // ✅ REQUIRED
        // console.log({ id, payload });
        if (!id || id === "null") {
            return NextResponse.json(
                { message: "Invitation ID is required!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/user-invitation/${id}/resend-invitation`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({ endpoint, headers, method: "POST", payload });
        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        if (status === 200 || status === 204) {
            // console.log({ data });
            console.log("======== api-call-end =======", { status });
            return NextResponse.json(data, { status: 200 });
        }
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

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status || 401 }
            );
        }

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());
        // const payload = await req.json();
        const { id } = await params; // ✅ REQUIRED

        const accessToken = auth.token;

        if (!id) {
            return NextResponse.json(
                { message: "User ID is required" },
                { status: 400 }
            );
        }
        let endpoint = `/api/identity/users/${id}`;

        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        console.log({ endpoint, headers, method: "DELETE" });
        const { data, status } = await TrueParserApi.delete(
            endpoint,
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
        if (error?.response) {
            console.log('Response status:', error?.response?.status);
            console.log('Response headers:', error?.response?.headers);
            console.log('Response data:', error?.response?.data);
            console.log('Response config:', {
                url: error?.response?.config?.url, method: error?.response?.config?.method, headers: error?.response?.config?.headers, data: error?.response?.config?.data
            });
        } else if (error?.request) {
            console.log('No response received');
            console.log('Request details:', error?.request);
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

// // ======= we will work if necessary  -> Delete <- ==========
