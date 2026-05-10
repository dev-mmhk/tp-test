// app/api/backend/identity-parsing-instance/{id}/credential/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { getParserInstanceAuth, requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import axios from "axios";
export const runtime = 'nodejs';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        // form data is coming as a stream, so we need to parse it
        // const formData = await req.formData();
        // const formEntries = Object.fromEntries(formData.entries());
        // console.log({ formEntries });

        const query_params = req.nextUrl.searchParams;
        const { mode_key, mode_value } = Object.fromEntries(query_params.entries());
        const { id: parserInstanceId } = await params; // ✅ REQUIRED
        // const accessToken = req.cookies.get("accessToken")?.value;
        const parserInstanceToken = req.cookies.get(`parser_instance_access_token_${parserInstanceId}`)?.value;

        if (!parserInstanceId) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        let parserAuth: any = null;
        if (!parserInstanceToken) {
            parserAuth = await getParserInstanceAuth(parserInstanceId, accessToken);
        } else {
            parserAuth = {
                accessToken: parserInstanceToken,
            }
        }

        // if (!parserAuth?.accessToken) {
        //     return NextResponse.json(
        //         {
        //             message: "Not authenticated. Token missing.",
        //             title: "Unauthorized!",
        //             status: 401
        //         },
        //         { status: 401 }
        //     );
        // }
        const formData = await req.formData();
        // console.log({ formData });

        // Received multipart on my Next.js route
        const file = formData.get("file") as File;
        const bytes = Buffer.from(await file.arrayBuffer());
        // `${process.env.NEXT_PARSER_API_URL}/api/v1/documents/upload?pdfMode=${"SingleColumn"}&fileName=${encodeURIComponent(file.name)}`,
        let queryString = mode_key && mode_value ? `?${mode_key}=${mode_value}` : "";
        if (queryString) {
            queryString += `&fileName=${encodeURIComponent(file.name)}`;
        } else {
            queryString += `?fileName=${encodeURIComponent(file.name)}`;
        }
        let endpoint = `${process.env.NEXT_PARSER_API_URL}/api/v1/documents/upload${queryString}`;
        console.log({
            endpoint, method: "POST",
            headers, parserInstanceId: parserInstanceId,
            parserToken: parserAuth?.accessToken,
        });
        const { data: uploadedData, status: uploadStatus } = await axios.post(
            endpoint,
            bytes,
            {
                headers: {
                    "Content-Type": file.type,
                    "Content-Disposition": `attachment; filename="${file?.name}"`,
                    "Authorization": `Bearer ${parserAuth?.accessToken}`,
                    "__tenant": auth.tenantName || "",
                },
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
            }
        );
        const uploaded_data_payload: any = {
            ...uploadedData
        };
        // console.log({ uploaded_data_payload, uploadStatus }); // uploadStatus = 202

        try {
            const { data: parsingData } = await TrueParserApi.post(
                "/api/app/parsing-job/ingest",
                uploaded_data_payload,
                { headers }
            );
            const response = NextResponse.json(parsingData, { status: 200 });
            /* =======================
            SECURE COOKIES IF NOT ALREADY SET
            ======================= */
            if (!parserInstanceToken) {
                const now = Date.now();
                const accessTokenExpires = now + (Number(parserAuth?.expires_in) * 1000); // in milliseconds

                response.cookies.set(`parser_instance_access_token_${parserInstanceId}`, parserAuth?.access_token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    expires: new Date(accessTokenExpires),
                });

            }

            console.log("======== api-call-end =======", {
                // parserAuth,
                uploadStatus, uploadedData
            });

            return response;
        } catch (ingestError: any) {
            console.log("Ingest API failed:", ingestError?.response?.data);

            throw {
                message: "Parsing ingest failed.",
                response: {
                    // ✅ attach this for debugging
                    data: uploadedData,
                },
                status: ingestError?.response?.status || 500
            };
        }
    } catch (error: any) {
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
        }
        console.log('==================');
        return NextResponse.json(
            {
                title: "Error!",
                data: error?.response?.data || {},
                message: error?.response?.data?.error?.message || error?.response?.data?.message,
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
//         // const query_string = req.nextUrl.searchParams;
//         // console.log({ params: Object.fromEntries(params.entries()) });
//         // I need to params values here
//         // console.log({ maxResultCount, skipCount, Filter, Sorting, ExtraProperties });

//         const accessToken = auth.token;

//         if (!id) {
//             return NextResponse.json(
//                 { message: "Invalid Request", title: "Error!" },
//                 { status: 400 }
//             );
//         }
//         let endpoint = `/api/app/parsing-instance/${id}/credentials`; // GET: /api/app/parsing-instance/{id}/credentials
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
//         console.log("======== api-call-end =======", { data, status });
//         if (status === 200) {
//             const connect_payload: any = new URLSearchParams({
//                 grant_type: "client_credentials",
//                 client_id: data?.clientId,
//                 client_secret: data?.clientSecret,
//                 scope: "TrueParser.API",
//             });

//             const connect_headers: Record<string, string> = {
//                 "Content-Type": "application/x-www-form-urlencoded",
//                 "__tenant": auth.tenantName || "",
//             };
//             const { data: tokenData } = await TrueParserApi.post("/connect/token", connect_payload, {
//                 headers: connect_headers,
//             });
//             console.log({ tokenData });
//             const response = NextResponse.json({ user_info: tokenData }, { status: 200 });
//             const now = Date.now();
//             const accessTokenExpires = now + (Number(tokenData?.exp) * 1000); // in milliseconds
//             /* =======================
//             SECURE COOKIES
//             ======================= */

//             response.cookies.set("accessToken", data?.access_token, {
//                 httpOnly: true,
//                 secure: true,
//                 sameSite: "lax",
//                 expires: new Date(accessTokenExpires),
//             });

//             // return tokenData;
//             return NextResponse.json(data, { status: 200 });
//         }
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

// updating permission for an application (app-wise permission)
// export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
//     try {
//         const body = await req.json();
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
//         if (!id) {
//             return NextResponse.json(
//                 { message: "Application ID is required", title: "Error!" },
//                 { status: 400 }
//             );
//         }

//         const accessToken = auth.token;

//         let endpoint = `/api/app/parsing-instance/${id}`; // PUT: /api/app/parsing-instance/{id}
//         const headers: any = {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${accessToken}`,
//         };
//         if (auth?.tenantName) {
//             headers["__tenant"] = auth.tenantName;
//             endpoint = `/api/app/tenant-application/${id}/application`; // PUT: /api/app/tenant-application/{id}/application
//         }

//         console.log({ payload: { [body?.key || "unknown"]: body?.value }, endpoint, method: "PUT", headers });

//         if (!body?.key || typeof body?.value === "undefined") {
//             return NextResponse.json(
//                 { message: "Invalid request body. 'key' and 'value' are required.", title: "Error!" },
//                 { status: 400 }
//             );
//         }

//         const { data, status } = await TrueParserApi.put(
//             endpoint, { [body?.key]: body?.value },
//             { headers: headers }
//         );
//         console.log("======== api-call-end =======", { status });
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

// export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
//     try {
//         const auth = await requireAuth();

//         if (!auth.ok) {
//             return NextResponse.json(
//                 { message: auth?.error, title: "Unauthorized!", status: 401 },
//                 { status: auth?.status || 401 }
//             );
//         }

//         // const params = req.nextUrl.searchParams;
//         // const { id } = Object.fromEntries(params.entries());
//         // const payload = await req.json();
//         const { id } = await params; // ✅ REQUIRED
//         // return NextResponse.json({ success: true }, { status: 200 });

//         const accessToken = auth.token;

//         if (!id) {
//             return NextResponse.json(
//                 { message: "Parsing Instance ID is required" },
//                 { status: 400 }
//             );
//         }
//         let endpoint = `/api/app/parsing-instance/${id}`;

//         const headers: any = {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${accessToken}`,
//         };
//         if (auth?.tenantName) {
//             headers["__tenant"] = auth.tenantName;
//         }
//         console.log({ endpoint, method: "DELETE", headers });
//         const { data, status } = await TrueParserApi.delete(
//             endpoint,
//             { headers: headers }
//         );
//         console.log(`======== api-call-end ======= ${status}`);
//         return NextResponse.json(data, { status: 200 });
//     } catch (error: any) {
//         // === ERROR LOGGING ===
//         console.log('=== ERROR DEBUG ===');
//         console.log('Error type:', error?.constructor?.name);
//         console.log('Error message:', error?.message);
//         if (error?.response) {
//             console.log('Response status:', error?.response.status);
//             console.log('Response headers:', error?.response.headers);
//             console.log('Response data:', error?.response.data);
//             console.log('Response config:', {
//                 url: error?.response?.config?.url, method: error?.response?.config?.method, headers: error?.response?.config?.headers, data: error?.response?.config?.data
//             });
//         } else if (error?.request) {
//             console.log('No response received');
//             console.log('Request details:', error?.request);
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