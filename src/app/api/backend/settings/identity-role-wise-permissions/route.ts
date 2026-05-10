// app/api/backend/settings/identity-role-wise-permissions/route.ts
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

        const params = req.nextUrl.searchParams;
        const { providerKey, providerName } = Object.fromEntries(params.entries());
        const { permissionName, isGranted } = await req.json();
        if (!permissionName || !providerKey || !providerName) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }
        const payload: any = {
            permissions: [
                {
                    name: permissionName,
                    isGranted: isGranted
                }
            ]
        };

        const accessToken = auth.token;
        // there providerKey = role_name , providerName = R for role-wise permissions
        let endpoint = `/api/permission-management/permissions?providerName=${providerName}&providerKey=${providerKey}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        console.log({
            endpoint,
            method: "PUT",
            payload_permission: payload?.permissions, payload,
            providerKey, providerName
        });

        const { data, status } = await TrueParserApi.put(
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
