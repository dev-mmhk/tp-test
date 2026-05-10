// app/api/backend/identity-license-region/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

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

        let endpoint = `/api/app/license-region`;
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

// Creation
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

        // const validateResult = validateLicenseBody(body);
        // // console.log({ validateResult });

        // if (validateResult) {
        //     return NextResponse.json(
        //         { ...validateResult?.data },
        //         { status: validateResult?.status }
        //     );
        // }

        const payload: any = {
            code: body?.code?.trim() || "", //"CmAGmFPa6U5Cf38XWiORhpFA7Vv6EvzpvaxJA6ueWLQAplQqg-",
            name: body?.name?.trim() || "", // "string",
            description: body?.description || "", // "string", required
            isActive: body?.isActive, // boolean
            // licenseServerUrl: body?.licenseServerUrl || "", // "string",
        };

        const accessToken = auth.token;

        const endpoint = `/api/app/license-region`;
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

        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        // console.log({ data });
        console.log("======== api-call-end =======", { status });
        // if (status === 200) {
        // }
        return NextResponse.json(data, { status: 200 });
    } catch (error: any) {
        // === ERROR LOGGING ===
        console.log('=== ERROR DEBUG ===');
        console.log('Error type:', error?.constructor.name);
        console.log('Error message:', error?.message);
        if (error.response) {
            console.log('Response status:', error?.response?.status);
            console.log('Response headers:', error?.response?.headers);
            console.log('Response data:', error?.response?.data);
            console.log('Response config:', {
                url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
            });
        } else if (error?.request) {
            console.log('No response received');
            console.log('Request details:', error.request);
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

// Updating
export async function PUT(req: NextRequest) {

    try {
        const body = await req.json();
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        // const query_string = req.nextUrl.searchParams;
        // console.log({ params: Object.fromEntries(params.entries()) });
        // I need to params values here
        // const { id } = Object.fromEntries(query_string.entries());
        if (!body?.id) {
            return NextResponse.json(
                {
                    title: "Bad Request",
                    message: "License id is missing",
                    status: 400
                },
                { status: 400 }
            );
        }

        // const validateResult = validateLicenseBody(body);
        // // console.log({ validateResult });
        // if (validateResult) {
        //     return NextResponse.json(
        //         { ...validateResult?.data },
        //         { status: validateResult?.status }
        //     );
        // }

        const payload: any = {
            code: body?.code?.trim() || "", //"CmAGmFPa6U5Cf38XWiORhpFA7Vv6EvzpvaxJA6ueWLQAplQqg-",
            name: body?.name?.trim() || "", // "string",
            description: body?.description?.trim() || "", // "string", required
            isActive: body?.isActive, // boolean
            // licenseServerUrl: body?.licenseServerUrl || "", // "string",
        };

        const accessToken = auth.token;

        const endpoint = `/api/app/license-region/${body?.id}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({
            endpoint, method: "PUT",
            payload, headers
        });

        const { data, status } = await TrueParserApi.put(
            endpoint,
            payload,
            { headers: headers }
        );
        // console.log({ data });
        console.log("======== api-call-end =======", { status });
        // if (status === 200) {
        // }
        return NextResponse.json(data, { status: 200 });
    } catch (error: any) {
        // === ERROR LOGGING ===
        console.log('=== ERROR DEBUG ===');
        console.log('Error type:', error?.constructor.name);
        console.log('Error message:', error?.message);
        if (error.response) {
            console.log('Response status:', error?.response?.status);
            console.log('Response headers:', error?.response?.headers);
            console.log('Response data:', error?.response?.data);
            console.log('Response config:', {
                url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
            });
        } else if (error?.request) {
            console.log('No response received');
            console.log('Request details:', error.request);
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

// Deleting
export async function DELETE(req: NextRequest) {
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
        const { id } = Object.fromEntries(query_string.entries());
        if (!id) {
            return NextResponse.json(
                {
                    title: "Bad Request",
                    message: "License id is missing",
                    status: 400
                },
                { status: 400 }
            );
        }

        const accessToken = auth.token;

        const endpoint = `/api/app/license-region/${id}`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({
            endpoint, method: "DELETE", headers
        });

        const { status } = await TrueParserApi.delete(
            endpoint,
            { headers: headers }
        );
        // console.log({ data });
        console.log("======== api-call-end =======", { status });

        return NextResponse.json(
            { message: "Deleted Successfully!" },
            { status: 200 }
        );
    } catch (error: any) {
        // === ERROR LOGGING ===
        console.log('=== ERROR DEBUG ===');
        console.log('Error type:', error?.constructor.name);
        console.log('Error message:', error?.message);
        if (error.response) {
            console.log('Response status:', error?.response?.status);
            console.log('Response headers:', error?.response?.headers);
            console.log('Response data:', error?.response?.data);
            console.log('Response config:', {
                url: error?.response.config.url, method: error?.response.config.method, headers: error?.response.config.headers, data: error?.response.config.data
            });
        } else if (error?.request) {
            console.log('No response received');
            console.log('Request details:', error.request);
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

function validateLicenseBody(body: any) {
    let error: string = "";

    if (!body?.name?.trim()) {
        error = "Name is required.";
    } else if (typeof body?.isActive !== "boolean") {
        error = "Is Active must be a boolean.";
    } else if (!body?.description?.trim()) {
        error = "Description is required.";
    } else if (!body?.code?.trim()) {
        error = "Code is required.";
    }

    if (error) {
        return {
            data: {
                title: "Bad Request",
                message: error,
                status: 400
            },
            status: 400
        };
    }

    return null; // validation passed
}
