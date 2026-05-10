// app/api/backend/identity-parsing-instance/{id}/documents/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { getParserInstanceAuth, requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { STATUS_ENUM } from "@/constants/enums";
// import axios from "axios";
// import { log } from "console";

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

        // const params = req.nextUrl.searchParams;
        // const { id } = Object.fromEntries(params.entries());
        const { id: parserInstanceId } = await params; // ✅ REQUIRED
        if (!parserInstanceId) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;
        let parserAuth: any = null;
        const parserInstanceToken = req.cookies.get(`parser_instance_access_token_${parserInstanceId}`)?.value;
        if (!parserInstanceToken) {
            parserAuth = await getParserInstanceAuth(parserInstanceId, accessToken);
        } else {
            parserAuth = {
                accessToken: parserInstanceToken,
            }
        }

        let endpoint = `${process.env.NEXT_PARSER_API_URL}/api/v1/documents/status/batch`; // GET: /api/v1/documents/status/batch
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${parserAuth?.accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        const body = await req.json();
        console.log({ endpoint, method: "POST", headers, parserInstanceId: parserInstanceId });
        const { data: batchData, status: batchStatus } = await TrueParserApi.post(
            endpoint, body,
            { headers: headers }
        );
        const payload = {
            parsingInstanceId: parserInstanceId,
            items: batchData?.items.map((item: any) => {
                const statusObj = item?.status;
                // console.log({ item, statusObj });

                return {
                    documentId: item.documentId,
                    status:
                        statusObj?.statusInt ??
                        STATUS_ENUM[statusObj?.status?.toLowerCase()] ??
                        0, // fallback to Unknown
                };
            }),
        };
        // console.log("======== api-call-end =======", { payload, batchStatus, batchData_items: batchData?.items });
        const new_headers = {
            ...headers,
            "Authorization": `Bearer ${accessToken}`,
        };
        endpoint = `/api/app/parsing-job/batch-update-statuses`;
        console.log({ endpoint, method: "GET", headers: new_headers });
        const { data, status: updated_batch_status } = await TrueParserApi.post(endpoint, payload, { headers: new_headers });
        // console.log("======== api-call-end =======", { batchStatus, batchData, updateStatusResponse: data, status });
        const response = NextResponse.json(data, { status: 200 });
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
        console.log("======== api-call-end =======", { batchStatus, updated_batch_status });
        return response;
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