// app/api/backend/settings/identity-plans/{id}/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

// export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
//     try {
//         const auth = await requireAuth();

//         if (!auth.ok) {
//             return NextResponse.json(
//                 { message: auth?.error, title: "Unauthorized!", status: 401 },
//                 { status: auth?.status }
//             );
//         }

//         // const query_string = req.nextUrl.searchParams;
//         // console.log({ params: Object.fromEntries(params.entries()) });
//         // I need to params values here
//         // console.log({ maxResultCount, skipCount, Filter, Sorting, ExtraProperties });

//         const accessToken = auth.token;

//         let endpoint = `/api/identity/keys/all`;
//         if (params?.id) {
//             endpoint = `/api/identity/keys/${params?.id}`
//         }
//         const headers: any = {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${accessToken}`,
//         };
//         if (auth?.tenantName) {
//             headers["__tenant"] = auth.tenantName;
//         }
//         console.log({ endpoint, method: "GET", headers, id: params?.id });
//         const { data, status } = await TrueParserApi.get(
//             endpoint,
//             { headers: headers }
//         );
//         console.log("======== api-call-end =======", { status });
//         // if (status === 200) {
//         //     return NextResponse.json(data, { status: 200 });
//         // }
//         return NextResponse.json(data, { status: 200 });
//     } catch (error: any) {
//         console.log('=== ERROR DEBUG ===');
//         console.log('Error type:', error?.constructor?.name);
//         console.log('Error message:', error?.message);
//         if (error.response) {
//             console.log('Response status:', error?.response?.status);
//             console.log('Response headers:', error?.response?.headers);
//             console.log('Response data:', error?.response?.data);
//             console.log('Response config:', {
//                 url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
//             });
//         }
//         console.log('==================');
//         return NextResponse.json(
//             {
//                 title: "Error!",
//                 data: error?.response?.data || {},
//                 message: error?.response?.data?.error?.message || error?.message,
//                 status: error?.response?.status || 500
//             },
//             { status: error?.response?.status || 500 }
//         );
//     }
// };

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
        const body = await req.json();
        const { id } = await params; // ✅ REQUIRED
        const { key, value } = body;
        if (!key || !id) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }
        if (!("key" in body) || !("value" in body)) {
            return NextResponse.json(
                { title: "Error!", message: "Key and value are required!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/plan/${id}`;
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

        console.log({ endpoint, method: "PUT", headers, payload });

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

// Sync a plan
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
        // const body = await req.json();
        // const { key, value } = body;
        const { id } = await params; // ✅ REQUIRED
        if (!id) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/plan/${id}/sync-plan`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({ endpoint, method: "PUT", headers });

        const { data, status } = await TrueParserApi.post(
            endpoint, null,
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
        // return NextResponse.json({ success: true }, { status: 200 });

        const accessToken = auth.token;

        if (!id) {
            return NextResponse.json(
                { message: "Plan ID is required" },
                { status: 400 }
            );
        }
        let endpoint = `/api/app/plan/${id}`;

        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        console.log({ endpoint, method: "DELETE", headers });
        const { data, status } = await TrueParserApi.delete(
            endpoint,
            { headers: headers }
        );
        console.log(`======== api-call-end ======= ${status}`);
        return NextResponse.json(data, { status: 200 });
    } catch (error: any) {
        // === ERROR LOGGING ===
        console.log('=== ERROR DEBUG ===');
        console.log('Error type:', error?.constructor?.name);
        console.log('Error message:', error?.message);
        if (error?.response) {
            console.log('Response status:', error?.response.status);
            console.log('Response headers:', error?.response.headers);
            console.log('Response data:', error?.response.data);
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
