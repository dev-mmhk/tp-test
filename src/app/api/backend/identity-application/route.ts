// app/api/backend/identity-application/route.ts
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextAuth]/route";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/utils/services/auth/requireAuth";
import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";

// scroll to top on component load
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

        let endpoint = `/api/app/host-application/host-applications`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
            endpoint = `/api/app/tenant-application/available-applications`;
        }
        if (maxResultCount) endpoint += `?maxResultCount=${maxResultCount}`;
        if (skipCount) endpoint += maxResultCount ? `&skipCount=${skipCount}` : `?skipCount=${skipCount}`;
        if (Filter) endpoint += (maxResultCount || skipCount) ? `&Filter=${encodeURIComponent(Filter as string)}` : `?Filter=${encodeURIComponent(Filter as string)}`;
        if (Sorting) endpoint += (maxResultCount || skipCount || Filter) ? `&Sorting=${encodeURIComponent(Sorting as string)}` : `?Sorting=${encodeURIComponent(Sorting as string)}`;
        if (ExtraProperties) endpoint += (maxResultCount || skipCount || Filter || Sorting) ? `&ExtraProperties=${encodeURIComponent(ExtraProperties as string)}` : `?ExtraProperties=${encodeURIComponent(ExtraProperties as string)}`;
        console.log({
            endpoint, method: "GET",
            // headers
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
        console.log('=== Get Application ERROR DEBUG ===');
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

// Create Application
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

        // console.log({ body });

        // ======== Validations =======
        // if (!("displayName" in body) || !body?.displayName?.trim()) {
        //     return NextResponse.json(
        //         { title: "Bad Request", message: "App display name is required", status: 400 },
        //         { status: 400 }
        //     );
        // }
        // if (auth?.tenantName) {
        //     if (!("regionCode" in body)) {
        //         return NextResponse.json(
        //             { title: "Bad Request", message: "Region code is required", status: 400 },
        //             { status: 400 }
        //         );
        //     } else if (!("isEnabled" in body)) {
        //         return NextResponse.json(
        //             { title: "Bad Request", message: "App activation is required", status: 400 },
        //             { status: 400 }
        //         );
        //     }

        // } else {
        //     if (!("applicationType" in body)) {
        //         return NextResponse.json(
        //             { title: "Bad Request", message: "Application type is required", status: 400 },
        //             { status: 400 }
        //         );
        //     }
        //     if (body?.applicationType === 0) {
        //         if (!("redirectUri" in body) || !body?.redirectUri?.trim()) {
        //             return NextResponse.json(
        //                 { title: "Bad Request", message: "Redirect URI is required", status: 400 },
        //                 { status: 400 }
        //             );
        //         } else if (!("postLogoutRedirectUri" in body) || !body?.postLogoutRedirectUri?.trim()) {
        //             return NextResponse.json(
        //                 { title: "Bad Request", message: "Post logout redirect URI is required", status: 400 },
        //                 { status: 400 }
        //             );
        //         }
        //     }
        // }
        // ======== Validations =======

        // {
        //     "displayName": "string",
        //     "regionCode": "string",
        //     "isEnabled": true
        // }

        let payload: any = {
            displayName: body?.displayName || "", // string
        };

        if (auth?.tenantName) {
            payload = {
                ...payload,
                isEnabled: body?.isEnable, // boolean
                allowedDomain1: body?.allowedDomain1 || "", // string
                allowedDomain2: body?.allowedDomain2 || "", // string
                allowedDomain3: body?.allowedDomain3 || "", // string
            }
            if (body?.regionCode) {
                payload.regionCode = body?.regionCode || ""; // string
            }
        } else {
            payload["applicationType"] = body?.applicationType || 0;
            if (body?.applicationType === 1) {
                delete payload.redirectUri;
                delete payload.postLogoutRedirectUri;
            } else {
                payload["redirectUri"] = body?.redirectUri || "";
                payload["postLogoutRedirectUri"] = body?.postLogoutRedirectUri || "";
            }
        }

        const accessToken = auth.token;

        let endpoint = `/api/app/host-application/host-application`;
        const headers: any = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        };
        if (auth?.tenantName) {
            headers["__tenant"] = auth.tenantName;
            endpoint = `/api/app/tenant-application/application`;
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
        if (status === 200) {
            return NextResponse.json(data, { status: 200 });
        }

        return NextResponse.json(
            data,
            { status: status || 200 }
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
}

export async function PUT(req: NextRequest) {
    try {
        const auth = await requireAuth();

        if (!auth.ok) {
            return NextResponse.json(
                { message: auth?.error, title: "Unauthorized!", status: 401 },
                { status: auth?.status }
            );
        }

        const params = req.nextUrl.searchParams;
        const { providerKey, providerName } = Object.fromEntries(params.entries());
        const { permissionName, isGranted } = await req.json();
        if (!permissionName || !providerKey || !providerName) {
            return NextResponse.json(
                { message: "Invalid Request", title: "Error!" },
                { status: 400 }
            );
        }
        const innerPermission = {
            name: permissionName,
            isGranted: isGranted
        };
        const payload: any = {
            permissions: [
                innerPermission
            ]
        };

        const accessToken = auth.token;
        // there providerKey = application?.clientId , providerName = R for app-wise permissions
        let endpoint = `/api/permission-management/permissions?providerName=${providerName}&providerKey=${providerKey}`;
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
            payload, innerPermission,
            providerKey, providerName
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

