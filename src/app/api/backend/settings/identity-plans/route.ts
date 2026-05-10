// app/api/backend/settings/identity-plans/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

// GET all plans by scrolling (with pagination, filtering, sorting)
export async function GET(req: NextRequest) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const query_string = req.nextUrl.searchParams;
        // console.log({ params: Object.fromEntries(params.entries()) });
        // I need to params values here
        const { maxResultCount, skipCount, Filter, Sorting, ExtraProperties } = Object.fromEntries(query_string.entries());
        // console.log({ maxResultCount, skipCount, Filter, Sorting, ExtraProperties });

        const accessToken = auth.token;

        let endpoint = `/api/app/plan`;
        if (maxResultCount) endpoint += `?maxResultCount=${maxResultCount}`;
        if (skipCount) endpoint += maxResultCount ? `&skipCount=${skipCount}` : `?skipCount=${skipCount}`;
        if (Filter) endpoint += (maxResultCount || skipCount) ? `&Filter=${encodeURIComponent(Filter as string)}` : `?Filter=${encodeURIComponent(Filter as string)}`;
        if (Sorting) endpoint += (maxResultCount || skipCount || Filter) ? `&Sorting=${encodeURIComponent(Sorting as string)}` : `?Sorting=${encodeURIComponent(Sorting as string)}`;
        if (ExtraProperties) endpoint += (maxResultCount || skipCount || Filter || Sorting) ? `&ExtraProperties=${encodeURIComponent(ExtraProperties as string)}` : `?ExtraProperties=${encodeURIComponent(ExtraProperties as string)}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }
        console.log({
            endpoint, method: "GET",
            headers
        });
        const { data, status } = await TrueParserApi.get(
            endpoint,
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

// Update plan (PUT)
export async function PUT(req: NextRequest) {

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
        const { key, value, id } = await req.json();
        if (!key) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }
        if (key === "name" && !value?.trim()) {
            return NextResponse.json(
                { message: "Role name is required!", title: "Error!" },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        let endpoint = `/api/identity/roles/${id}`;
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
            // headers
        });

        const { data, status } = await TrueParserApi.put(
            endpoint,
            { [key]: value },
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200 || status === 204) {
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

// Create new plan (POST)
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        // const validateResult = validatePlanBody(body);
        // // console.log({ validateResult });

        // if (validateResult) {
        //     return NextResponse.json(
        //         { ...validateResult?.data },
        //         { status: validateResult?.status }
        //     );
        // }

        const payload: any = {
            name: body?.name || "",
            price: body?.price || 0,
            currencyCode: body?.currencyCode || null,
            maxDocumentUnitsPerMonth: body?.maxDocumentUnitsPerMonth || 0,
            // maxDocumentUnitsPerWeek: body?.maxDocumentUnitsPerWeek || 0,
            // maxDocumentUnitsPerDay: body?.maxDocumentUnitsPerDay || 0,
            // maxDocumentUnitsPerHour: body?.maxDocumentUnitsPerHour || 0,
            // maxApiRequestsPerMinute: body?.maxApiRequestsPerMinute || 0,
            advancedPdfExtraction: body?.advancedPdfExtraction || false,
            ocrPdfExtraction: body?.ocrPdfExtraction || false,
            dynamicFeatures: body?.allowedFormats?.trim()
                ? [
                    {
                        featureKey: 'allowedFormats',   // hardcoded — current version
                        valueType: 4,                   // Array
                        arrayItemType: 0,               // String items
                        values: body?.allowedFormats
                            .split(',')
                            .map((v: string) => v.trim())
                            .filter(Boolean),             // ["pdf", "docx", "png"]
                    },
                ]
                : [],
        };

        const accessToken = auth.token;

        const endpoint = `/api/app/plan`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({
            endpoint, method: "POST",
            payload, headers
        });
        // return NextResponse.json({ message: "Key generated successfully" }, { status: 200 });
        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        // if (status === 200) {
        // }
        return NextResponse.json(data, { status: 200 });
    } catch (error: any) {
        // === ERROR LOGGING ===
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
}

// function validatePlanBody(body: any) {
//     let error: string = "";
//     // name: "",
//     // price: 0,
//     // currencyCode: "",
//     // maxConnections: 0,
//     // maxDocuments: 0,
//     // maxUsersPerDoc: 0,
//     // opsPerMinute: 0,
//     // externalIdentifier: ""
//     console.log({ body });

//     if (!("name" in body) || !body?.name) {
//         error = "Plan name is required";
//     } else if (!("price" in body)) {
//         error = "Plan price is required";
//     } else if (!("currencyCode" in body) || !body?.currencyCode) {
//         error = "Currency code is required";
//     } else if (!("maxConnections" in body)) {
//         error = "Max connections is required";
//     } else if (!("maxDocuments" in body)) {
//         error = "Max documents is required";
//     } else if (!("maxUsersPerDoc" in body)) {
//         error = "Max users per document is required";
//     } else if (!("opsPerMinute" in body)) {
//         error = "Operations per minute is required";
//     } else if (!("externalIdentifier" in body)) {
//         error = "External identifier is required";
//     }

//     if (error) {
//         return {
//             data: {
//                 title: "Bad Request",
//                 message: error,
//                 status: 400
//             },
//             status: 400
//         };
//     }

//     return null; // validation passed
// }
