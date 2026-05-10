export const api_url = process.env.NEXT_API_URL;
export const ACCESS_TOKEN_EXPIRED_TIME = 15 * 60 * 1000; // 15 minutes
export const REFRESH_TOKEN_EXPIRED_TIME = 24 * 60 * 60 * 1000; // 24 hours

export const parseJwt = (token: string) => {
    const base64Payload = token.split('.')[1];
    const payload = Buffer.from(base64Payload, 'base64').toString('utf8');
    return JSON.parse(payload);
}

export const isTokenExpiring = (token: string, bufferSeconds = 120) => {
    const { exp } = parseJwt(token);

    const now = Math.floor(Date.now() / 1000);

    return exp - now < bufferSeconds;
}

export const matchRoute = (pathname: string, pattern: string) => {
    // Direct match (no params)
    if (!pattern.includes(":")) {
        return pathname === pattern || pathname.startsWith(pattern + "/");
    }

    // Dynamic matching (allow nested routes)
    const regex = new RegExp(
        "^" +
        pattern
            .replace(/:\w+/g, "[^/]+") + // replace :id
        "(?:/.*)?$"                   // allow sub-routes
    );

    return regex.test(pathname);
};
