import authConfig from "@/auth.config"
import NextAuth from "next-auth"
import type { NextAuthRequest } from "next-auth"

const { auth } = NextAuth(authConfig)
export const proxy = auth(async function proxy(req: NextAuthRequest) {
    if (!req.auth) {
        return Response.redirect(new URL('/api/auth/signin', req.nextUrl));
    }
})

export const config = {
    matcher: ["/admin/:path*", "/user/:path*"]
};