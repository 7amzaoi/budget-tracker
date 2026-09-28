import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  // `next` is attacker-controllable. Only accept a same-origin absolute path:
  // it must start with a single "/" and not "//" or "/\", which browsers can
  // resolve to another host (open redirect / phishing).
  const requested = searchParams.get('next');
  const next = requested && /^\/(?![/\\])/.test(requested) ? requested : '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
