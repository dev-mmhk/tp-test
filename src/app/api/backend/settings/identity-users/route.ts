// app/api/backend/settings/identity-users/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { getEmailErrorMessage } from "@/utils/services/auth/accountService";

export async function GET(req: NextRequest) {

    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const params = req.nextUrl.searchParams;
        // console.log({ params: Object.fromEntries(params.entries()) });
        // I need to params values here
        const { maxResultCount, skipCount, Filter, Sorting, ExtraProperties } = Object.fromEntries(params.entries());
        // console.log({ maxResultCount, skipCount, Filter, Sorting, ExtraProperties });

        const accessToken = auth.token;

        let endpoint = `/api/app/custom-account/users-with-roles`;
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
            endpoint,
            method: "GET",
            // headers
        });
        const { data, status } = await TrueParserApi.get(
            endpoint,
            { headers: headers }
        );
        console.log("======== api-call-end =======", { status });
        if (status === 200) {
            // Example: set cookie (optional)
            return NextResponse.json(data, { status: 200 });
        }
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

// invite user
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
        // const { id } = await params; // ✅ REQUIRED
        const { roleName, email, message } = await req.json();
        // // console.log({ id, payload });
        // const validationError = validatePutPayload({ roleName, email });
        // if (validationError) {
        //     return NextResponse.json(
        //         { title: validationError.title, message: validationError.message },
        //         { status: 400 }
        //     );
        // }

        const payload: any = {
            roleName: roleName || "",
            email: email || "",
            message: message || "",
        };

        const accessToken = auth.token;

        let endpoint = `/api/app/user-invitation/send-invitation`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        // console.log({ endpoint, headers, method: "POST", payload });
        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        if (status === 200 || status === 204) {
            // console.log({ data });
            console.log("======== api-call-end =======", { status });
            return NextResponse.json(data, { status: 200 });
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

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
        // const { id } = await params; // ✅ REQUIRED
        const { roleName, email, message } = await req.json();
        // console.log({ id, payload });
        const validationError = validatePutPayload({ roleName, email });
        if (validationError) {
            return NextResponse.json(
                { title: validationError.title, message: validationError.message },
                { status: 400 }
            );
        }

        const payload: any = {
            roleName,
            email,
            message: message || "",
        };

        const accessToken = auth.token;

        let endpoint = `/api/app/user-invitation/send-invitation`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
        }

        console.log({ endpoint, headers, method: "POST", payload });
        const { data, status } = await TrueParserApi.post(
            endpoint,
            payload,
            { headers: headers }
        );
        if (status === 200 || status === 204) {
            // console.log({ data });
            console.log("======== api-call-end =======", { status });
            return NextResponse.json(data, { status: 200 });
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

function validatePutPayload(body: any) {
    const { roleName, email } = body;

    if (!roleName?.trim() && !email) {
        return {
            title: "Error!",
            message: "Invalid Request",
        };
    }

    const emailError = getEmailErrorMessage(email);
    if (emailError) {
        return {
            title: "Error!",
            message: emailError,
        };
    }

    return null; // ✅ valid
}