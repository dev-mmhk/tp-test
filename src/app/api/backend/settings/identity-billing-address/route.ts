// app/api/backend/settings/identity-billing-address/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { decodeJwt } from "jose";
import { generalizeData } from "@/utils/services/generalization/generalizeData";
export async function PUT(req: NextRequest) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const body = await req.json();
        // if (!key || !value) {
        //     return NextResponse.json(
        //         { message: "Invalid Request", title: "Error!" },
        //         { status: 400 }
        //     );
        // }
        const payload: any = body;

        const accessToken = auth.token || "";
        const auth_user = decodeJwt(accessToken);
        // there providerKey = role_name , providerName = R for role-wise permissions
        let endpoint = `/api/app/custom-tenant/billing-address/${generalizeData(auth_user, "tenant_id")}`;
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
            payload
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

// validation for the below fields...
// { country: "", state: "", city: "", street: "", zipCode: "" }
// const validateRequestBody = (body: any) => {
//     const requiredFields = ["country", "state", "city", "street", "zipCode"];
//     for (const field of requiredFields) {
//         if (!body.hasOwnProperty(field)) {
//             return {
//                 valid: false,
//                 message: `Invalid or missing field: ${field}`
//             };
//         }
//     }
//     return { valid: true };
// };
