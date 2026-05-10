// app/api/backend/settings/identity-tenant-users/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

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

        const accessToken = auth.token;

        let endpoint = `/api/app/custom-tenant`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        if ("isActive" in payload) {
            if (payload?.isActive) {
                endpoint += `/enable-tenant/${id}`
            } else {
                endpoint += `/disable-tenant/${id}`
            }
        }
        console.log({
            endpoint,
            method: "POST"
        });
        const { data, status } = await TrueParserApi.post(
            endpoint,
            null,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200 || status === 204) {
        //     // console.log({ data });
        //     return NextResponse.json(data, { status: 200 });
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
                { message: "Tenant user ID is required" },
                { status: 400 }
            );
        }
        let endpoint = `/api/multi-tenancy/tenants/${id}`;

        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        console.log({
            endpoint,
            method: "DELETE"
        });
        const { data, status } = await TrueParserApi.delete(
            endpoint,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        if (status === 200 || status === 204) {
            // Example: set cookie (optional)
            return NextResponse.json(data, { status: 200 });
        }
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