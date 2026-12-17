import authConfig from "@/auth.config"
import NextAuth from "next-auth"
import type { NextAuthRequest } from "next-auth"

const { auth } = NextAuth(authConfig)
export const proxy = auth(async function proxy(req: NextAuthRequest) {
    if (!req.auth) {
        const signInUrl = new URL('/api/auth/signin', req.nextUrl);
        signInUrl.searchParams.set('callbackUrl', req.nextUrl.pathname + req.nextUrl.search);
        return Response.redirect(signInUrl);
    }
})

export const config = {
    matcher: ["/admin/:path*", "/user/:path*"]
};