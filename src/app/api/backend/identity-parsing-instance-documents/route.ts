// app/api/backend/identity-parsing-instance/{id}/route.ts
// import { NextRequest, NextResponse } from "next/server";
// import { requireAuth } from "@/utils/services/auth/requireAuth";
// import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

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
//         const { id: parsingInstanceId } = await params; // ✅ REQUIRED
//         // const query_string = req.nextUrl.searchParams;
//         // console.log({ params: Object.fromEntries(params.entries()) });
//         // I need to params values here
//         // const { maxResultCount, skipCount, Filter, Sorting, ExtraProperties } = Object.fromEntries(query_string.entries());
//         // console.log({ maxResultCount, skipCount, Filter, Sorting, ExtraProperties });

//         const accessToken = auth.token;

//         if (!parsingInstanceId) {
//             return NextResponse.json(
//                 { message: "Invalid Request", title: "Error!" },
//                 { status: 400 }
//             );
//         }
//         let endpoint = `/api/app/parsing-job/for-instance/${parsingInstanceId}`;

//         const headers: any = {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${accessToken}`,
//         };
//         if (auth?.tenantName) {
//             headers["__tenant"] = auth.tenantName;
//         }

//         console.log({ endpoint, method: "GET", headers, parsingInstanceId });
//         const { data, status } = await TrueParserApi.get(
//             endpoint,
//             { headers: headers }
//         );
//         console.log("======== api-call-end =======", { status });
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
