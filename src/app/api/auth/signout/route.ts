// app/api/auth/signout/route.ts
// import { TrueParserApi } from "@/utils/api-gateway/TrueParserApi";
import { logoutAuth } from "@/utils/services/auth/requireAuth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const response = NextResponse.json({ success: true }, { status: 200 });

        // const { payload }: any = await req.json();

        // const { data, status }: any = await TrueParserApi.post("/api/signout", payload);
        const { data, status } = await logoutAuth("logout-api");
        console.log("Logout Response: ", { data, status });
        const clearCookies = () => {
            const all_cookies = req.cookies.getAll();
            if (all_cookies?.length) {
                all_cookies?.map((cookie: any) => {
                    const name = cookie.name;
                    response.cookies.set(name, "", { maxAge: 0 });
                })
            }
        };
        clearCookies();


        // res.cookies.set("accessToken", "", { maxAge: 0 });
        // res.cookies.set("refreshToken", "", { maxAge: 0 });
        // res.cookies.set("tokenReceivedAt", "", { maxAge: 0 });
        // res.cookies.set("tokenExpiresAt", "", { maxAge: 0 });

        return response;

    } catch (error: any) {
        console.log("Signin error:", error?.response?.data || error.message);
        return NextResponse.json(
            { error: "Signout failed", details: error?.response?.data || error.message },
            { status: error?.response?.status || 500 }
        );
    }
}

