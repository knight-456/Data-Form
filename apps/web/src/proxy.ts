import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const url = request.nextUrl;

  // Get hostname (e.g., 'client1.localhost:3000', 'client1.1234-xyz.ngrok-free.app', 'client1.yourdomain.com')
  const hostname = request.headers.get('host') || '';

  // 1. Define your base domains that need to be stripped away
  // In a real application, you'd store your production domain in a .env file
  const baseDomains = [
    'localhost:3000',
    process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'yourdomain.com', // CHANGE THIS to your real production domain
  ];

  // 2. Determine if the request is coming through an Ngrok tunnel
  const isNgrok = hostname.includes('ngrok-free.app') || hostname.includes('ngrok.io');

  let subdomain = '';

  if (isNgrok) {
    // Ngrok logic: "client1.abc-123.ngrok-free.app"
    const parts = hostname.split('.');

    if (parts.length >= 3) {
      subdomain = parts[0];

      // If the extracted subdomain is the random ngrok string itself (meaning no subdomain was used), ignore it.
      if (subdomain === parts[parts.length - 3]) {
        subdomain = '';
      }
    }
  } else {
    // Localhost & Production logic
    const matchedBaseDomain = baseDomains.find(domain => hostname.endsWith(domain));

    if (matchedBaseDomain) {
      // If they are on the root domain directly (localhost:3000) or www, do nothing
      if (hostname === matchedBaseDomain || hostname === `www.${matchedBaseDomain}`) {
        return NextResponse.next();
      }

      // Extract subdomain: client1.localhost:3000 -> removes ".localhost:3000" -> leaves "client1"
      subdomain = hostname.replace(`.${matchedBaseDomain}`, '');
    }
  }

  // 3. Final validation
  if (!subdomain || subdomain === 'www') {
    return NextResponse.next();
  }

  // 4. Rewrite subdomain routes
  // E.g., client1.localhost:3000/dashboard -> secretly rewrites to /client1/dashboard
  url.pathname = `/${subdomain}${url.pathname}`;

  return NextResponse.rewrite(url);
}

// 5. Ensure proxy does not run on static files, images, service worker, manifest, or APIs
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest\\.json|sw\\.js|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|otf|eot)).*)',
  ],
};
