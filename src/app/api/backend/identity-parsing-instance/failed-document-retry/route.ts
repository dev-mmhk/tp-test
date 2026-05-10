// app/api/backend/identity-parsing-instance/failed-document-retry/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

// retrying failed parsing ingest by reusing the uploaded document data 
// stored in local storage from the previous failed attempt.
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

        const accessToken = auth.token;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        const endpoint = "/api/app/parsing-job/ingest";
        console.log({ endpoint, method: "POST", headers });


        try {
            const { data: parsingData } = await TrueParserApi.post(endpoint, body, { headers });
            const response = NextResponse.json(parsingData, { status: 200 });

            return response;
        } catch (ingestError: any) {
            console.log("Ingest API failed:", ingestError?.response?.data);

            throw {
                message: "Parsing ingest failed.",
                response: {
                    // ✅ attach this for debugging
                    data: body,
                },
                status: ingestError?.response?.status || 500
            };
        }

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