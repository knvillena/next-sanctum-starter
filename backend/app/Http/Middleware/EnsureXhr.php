<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rejects API calls that do not come from the SPA: they must be XHR requests sent over
 * HTTPS from a host listed in SANCTUM_STATEFUL_DOMAINS. Skipped in the local environment.
 */
class EnsureXhr
{
    public function handle(Request $request, Closure $next): Response
    {
        if (app()->isLocal()) {
            return $next($request);
        }

        if (! $request->ajax()) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $origin = (string) $request->headers->get('origin');

        if (parse_url($origin, PHP_URL_SCHEME) !== 'https') {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $originHost = preg_replace('/^www\./i', '', (string) parse_url($origin, PHP_URL_HOST));

        if (! in_array($originHost, config('sanctum.stateful'), true)) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return $next($request);
    }
}
