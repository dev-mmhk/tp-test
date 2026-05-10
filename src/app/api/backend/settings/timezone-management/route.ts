// app/api/backend/settings/timezone-management/route.ts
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
                { status: auth?.status }
            );
        }

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());
        const data_payload = await req.json();
        // const { id } = await params; // ✅ REQUIRED
        // return NextResponse.json({ success: true }, { status: 200 });
        // if (!key || !id) {
        //     return NextResponse.json(
        //         { message: "Invalid Request", title: "Error!" },
        //         { status: 400 }
        //     );
        // }
        if ("timezone" in data_payload) {
            if (!data_payload?.timezone) {
                return NextResponse.json(
                    { title: "Error!", message: "Timezone name is required!", },
                    { status: 400 }
                );
            }
        }

        const accessToken = auth.token;

        let endpoint = `/api/setting-management/timezone`;
        const headers: any = {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        const params: any = {
            timezone: data_payload?.timezone
        }

        console.log({
            endpoint,
            headers,
            method: "POST",
            params
        });

        const { data, status } = await TrueParserApi.post(
            endpoint,
            null,
            {
                params: params,
                headers: headers
            }
        );
        console.log("======== api-call-end =======", { status });
        if (status === 200 || status === 204) {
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
                message: error?.response?.data?.error?.message || error?.message,
                status: error?.response?.status || 500
            },
            { status: error?.response?.status || 500 }
        );
    }
};