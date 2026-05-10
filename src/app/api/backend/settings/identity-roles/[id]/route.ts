// app/api/backend/settings/identity-roles/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/identity/roles/all`;
        if (params?.id) {
            endpoint = `/api/identity/roles/${params?.id}`
        }
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        console.log({ endpoint, method: "GET", headers, id: params?.id });
        const { data, status } = await TrueParserApi.get(
            endpoint,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        if (status === 200) {
            // Example: set cookie (optional)
            return NextResponse.json(data, { status: 200 });
        }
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

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {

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
        const { id } = await params; // ✅ REQUIRED
        const { key, value, roleName } = await req.json();
        // return NextResponse.json({ success: true }, { status: 200 });
        if (!key || !id) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }

        // if (key === "name" && !value?.trim()) {
        //     return NextResponse.json(
        //         { message: "Role name is required.", title: "Error!" },
        //         { status: 400 }
        //     );
        // }

        const accessToken = auth.token;

        let endpoint = `/api/identity/roles/${id}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        const payload: any = {
            [key]: value
        }
        // roleName is required
        if (key !== "name") {
            payload["name"] = roleName;
        }
        console.log({ endpoint, method: "PUT", headers, payload });

        const { data, status } = await TrueParserApi.put(
            endpoint,
            payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        if (status === 200) {
            // console.log({ data });
            return NextResponse.json(data, { status: 200 });
        }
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
                message: error?.response?.data?.error?.details || error?.response?.data?.error?.message || error?.message,
                status: error?.response?.status || 500
            },
            { status: error?.response?.status || 500 }
        );
    }
};