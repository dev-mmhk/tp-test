// app/api/backend/identity-parsing-instance-documents/[documentId]/download/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { getParserInstanceAuth, requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

export async function POST(req: NextRequest, { params }: { params: Promise<{ documentId: string }> }) {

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
        const { documentId: documentId } = await params; // ✅ REQUIRED

        const accessToken = auth.token;
        const { parserInstanceId } = await req.json();

        if (!documentId || !parserInstanceId) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }
        let parserAuth: any = null;
        const parserInstanceToken = req.cookies.get(`parser_instance_access_token_${parserInstanceId}`)?.value;
        if (!parserInstanceToken) {
            parserAuth = await getParserInstanceAuth(parserInstanceId, accessToken);
        } else {
            parserAuth = {
                accessToken: parserInstanceToken,
            }
        }
        let endpoint = `${process.env.NEXT_PARSER_API_URL}/api/v1/documents/${documentId}/result`;

        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${parserAuth?.accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({ endpoint, method: "GET", headers, documentId });
        const { data, status } = await TrueParserApi.get(
            endpoint,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        return NextResponse.json(data, { status: 200 });
    } catch (error: any) {
        console.log('=== ERROR DEBUG ===');
        console.log('Error type:', error.constructor.name);
        console.log('Error message:', error.message);
        if (error.response) {
            console.log('Response status:', error.response.status);
            console.log('Response headers:', error.response.headers);
            console.log('Response data:', error.response.data);
            console.log('Response config:', {
                url: error.response.config.url, method: error.response.config.method, headers: error.response.config.headers, data: error.response.config.data
            });
        }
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
