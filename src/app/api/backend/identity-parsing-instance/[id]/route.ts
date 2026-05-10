// app/api/backend/identity-parsing-instance/{id}/route.ts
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
        const { id } = await params; // ✅ REQUIRED
        if (!id) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/parsing-instance/${id}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
            endpoint = `/api/app/tenant-application/${id}/regenerate-client-secret`;
        }

        console.log({ endpoint, method: "POST", headers });

        const { data, status } = await TrueParserApi.post(
            endpoint, null,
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

// updating permission for an application (app-wise permission)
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

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());
        const { id } = await params; // ✅ REQUIRED
        if (!id) {
            return NextResponse.json(
                { message: "Application ID is required", title: "Error!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/parsing-instance/${id}`; // PUT: /api/app/parsing-instance/{id}
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
            endpoint = `/api/app/tenant-application/${id}/application`; // PUT: /api/app/tenant-application/{id}/application
        }

        console.log({ payload: { [body?.key || "unknown"]: body?.value }, endpoint, method: "PUT", headers });

        if (!body?.key || typeof body?.value === "undefined") {
            return NextResponse.json(
                { message: "Invalid request body. 'key' and 'value' are required.", title: "Error!" },
                { status: 400 }
            );
        }

        const { data, status } = await TrueParserApi.put(
            endpoint, { [body?.key]: body?.value },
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
                { message: "Parsing Instance ID is required" },
                { status: 400 }
            );
        }
        let endpoint = `/api/app/parsing-instance/${id}`;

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

// export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {

//     try {
//         const auth = await requireAuth();

//         if (!auth.ok) {
//             return NextResponse.json(
//                 { message: auth?.error, title: "Unauthorized!", status: 401 },
//                 { status: auth?.status }
//             );
//         }

//         // const params = req.nextUrl.searchParams;
//         // const { id } = Object.fromEntries(params.entries());
//         const { id } = await params; // ✅ REQUIRED
//         const query_string = req.nextUrl.searchParams;
//         // console.log({ params: Object.fromEntries(params.entries()) });
//         // I need to params values here
//         const { maxResultCount, skipCount, Filter, Sorting, ExtraProperties } = Object.fromEntries(query_string.entries());
//         // console.log({ maxResultCount, skipCount, Filter, Sorting, ExtraProperties });

//         const accessToken = auth.token;

//         if (!id) {
//             return NextResponse.json(
//                 { message: "Invalid Request", title: "Error!" },
//                 { status: 400 }
//             );
//         }
//         let endpoint = `/api/app/tenant-key/key-history-for-application?ApplicationId=${id}`;
//         if (maxResultCount) endpoint += `&maxResultCount=${maxResultCount}`;
//         if (skipCount) endpoint += maxResultCount ? `&skipCount=${skipCount}` : `?skipCount=${skipCount}`;
//         if (Filter) endpoint += (maxResultCount || skipCount) ? `&Filter=${encodeURIComponent(Filter as string)}` : `?Filter=${encodeURIComponent(Filter as string)}`;
//         if (Sorting) endpoint += (maxResultCount || skipCount || Filter) ? `&Sorting=${encodeURIComponent(Sorting as string)}` : `?Sorting=${encodeURIComponent(Sorting as string)}`;
//         if (ExtraProperties) endpoint += (maxResultCount || skipCount || Filter || Sorting) ? `&ExtraProperties=${encodeURIComponent(ExtraProperties as string)}` : `?ExtraProperties=${encodeURIComponent(ExtraProperties as string)}`;
//         const headers: any = {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${accessToken}`,
//         };
//         if (auth?.tenantName) {
//             headers["__tenant"] = auth.tenantName;
//         }

//         console.log({ endpoint, method: "GET", headers, id: id });
//         const { data, status } = await TrueParserApi.get(
//             endpoint,
//             { headers: headers }
//         );
//         console.log("======== api-call-end =======", { status });
//         // if (status === 200) {
//         // }
//         return NextResponse.json(data, { status: 200 });
//     } catch (error: any) {
//         console.log('=== ERROR DEBUG ===');
//         console.log('Error type:', error.constructor.name);
//         console.log('Error message:', error.message);
//         if (error.response) {
//             console.log('Response status:', error.response.status);
//             console.log('Response headers:', error.response.headers);
//             console.log('Response data:', error.response.data);
//             console.log('Response config:', {
//                 url: error.response.config.url, method: error.response.config.method, headers: error.response.config.headers, data: error.response.config.data
//             });
//         }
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
