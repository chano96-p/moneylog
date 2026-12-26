import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { env } from "../env";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // getUser()는 요청마다 Auth 서버를 왕복 → 서명을 로컬 검증하는 getClaims() 사용.
  // 단, 비대칭 서명 키일 때만 로컬 검증 (HS256이면 내부에서 getUser()로 폴백).
  // 폐기된 세션은 토큰 만료 전까지 통과 — 쓰기는 각 액션의 getUser()가 막는다.
  // 만료된 세션 갱신은 getClaims() 내부의 getSession()이 처리한다.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = !!data;

  const isAuthPage =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/signup") ||
    request.nextUrl.pathname.startsWith("/forgot-password");

  const isPublicPath =
    request.nextUrl.pathname === "/auth/callback" ||
    request.nextUrl.pathname === "/reset-password";

  if (isPublicPath) return supabaseResponse;

  // 로그인 안 했는데 앱 화면 접근 → /login으로
  if (!isLoggedIn && !isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // 이미 로그인했는데 로그인/회원가입 페이지 접근 → 대시보드로
  if (isLoggedIn && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
