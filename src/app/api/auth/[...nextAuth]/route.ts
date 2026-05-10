// app/api/[...nextauth]/route.ts
import NextAuth, { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = {
    providers: [
        {
            id: "openidict",
            name: "OpenIddict",
            type: "oauth",
            wellKnown: `${process.env.NEXT_API_URL}/.well-known/openid-configuration`,
            clientId: process.env.NEXT_AUTH_CLIENT_ID!,
            clientSecret: process.env.NEXT_AUTH_CLIENT_SECRET!,
            authorization: { params: { scope: "openid profile email api offline_access" } },

            profile(profileData: any) {
                return {
                    id: profileData?.sub,
                    name: profileData?.name || profileData?.preferred_username,
                    email: profileData?.email,
                };
            },
        }
    ],

    session: { strategy: "jwt" },

    callbacks: {
        async jwt({ token, account }: any) {
            // Initial sign-in
            if (account) {
                token.accessToken = account.access_token;
                token.refreshToken = account.refresh_token;
                token.expiresIn = account.expires_in; // seconds until expiry
                token.tokenReceivedAt = Date.now(); // timestamp in ms
            }

            // 🕒 Auto refresh if expired
            const expiresAt = token.tokenReceivedAt + token.expiresIn * 1000;
            if (Date.now() > expiresAt) {
                try {
                    console.log("🔁 Refreshing access token...");
                    const res = await fetch(`${process.env.NEXT_API_URL}/connect/token`, {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: new URLSearchParams({
                            client_id: process.env.NEXT_AUTH_CLIENT_ID!,
                            client_secret: process.env.NEXT_AUTH_CLIENT_SECRET!,
                            grant_type: "refresh_token",
                            refresh_token: token.refreshToken,
                        }),
                    });

                    const refreshed = await res.json();

                    token.accessToken = refreshed.access_token;
                    token.refreshToken = refreshed.refresh_token ?? token.refreshToken;
                    token.expiresIn = refreshed.expires_in;
                    token.tokenReceivedAt = Date.now();
                } catch (error) {
                    console.error("Failed to refresh token:", error);
                }
            }

            return token;
        },

        async session({ session, token }: any) {
            session.accessToken = token.accessToken;
            session.refreshToken = token.refreshToken;
            session.expiresIn = token.expiresIn;
            session.tokenReceivedAt = token.tokenReceivedAt;
            return session;
        },
    },

    secret: process.env.NEXT_AUTH_CLIENT_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
