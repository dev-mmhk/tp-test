// app/api/backend/identity-application/{id}/assign-plan/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {

    try {
        const body = await req.json();
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const params = req.nextUrl.searchParams;
        const { id: applicationId } = Object.fromEntries(params.entries());
        // const { id: applicationId } = await params; // ✅ REQUIRED
        const payload = {
            openIddictApplicationId: applicationId,
            ...body
        };

        if (!applicationId) {
            return NextResponse.json(
                { title: "Error!", message: "Invalid Request" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/application-s3config`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({ endpoint, payload, method: "POST", headers });

        const { data, status } = await TrueParserApi.post(
            endpoint, payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200) {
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

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {

    try {
        const body = await req.json();
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const params = req.nextUrl.searchParams;
        const { id: openIddictApplicationId } = Object.fromEntries(params.entries());
        // const { id: openIddictApplicationId } = await params; // ✅ REQUIRED

        const { key, value, accessKey, secretKey } = body || {};
        let payload: any = {};
        if (!key && value === undefined) {
            payload = {
                accessKey: accessKey || null,
                secretKey: secretKey || null
            }
        } else {
            payload = {
                [key]: value || null
            }
        };

        if (!openIddictApplicationId) {
            return NextResponse.json(
                { title: "Error!", message: "Invalid Request" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/application-s3config?openIddictApplicationId=${openIddictApplicationId}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({ body, endpoint, payload, method: "PUT", headers });

        const { data, status } = await TrueParserApi.put(
            endpoint, payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200) {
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
                { status: auth?.status }
            );
        }

        const params = req.nextUrl.searchParams;
        const { id: openIddictApplicationId } = Object.fromEntries(params.entries());
        // const { id: openIddictApplicationId } = await params; // ✅ REQUIRED


        if (!openIddictApplicationId) {
            return NextResponse.json(
                { title: "Error!", message: "Invalid Request" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/application-s3config?openIddictApplicationId=${openIddictApplicationId}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({ endpoint, method: "DELETE", headers });

        const { data, status } = await TrueParserApi.delete(
            endpoint, { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200) {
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
