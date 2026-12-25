<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Symfony\Component\HttpFoundation\Cookie;

/**
 * Issues the XSRF cookie under a per-app name (config('session.xsrf_cookie')).
 *
 * Several apps on one parent domain (SESSION_DOMAIN=.example.test) would otherwise
 * overwrite each other's shared "XSRF-TOKEN" cookie. The frontend reads the same name
 * through NEXT_PUBLIC_XSRF_COOKIE and sends it back as the X-XSRF-TOKEN header.
 */
class PrefixedXsrfCookie extends PreventRequestForgery
{
    protected function newCookie($request, $config)
    {
        return new Cookie(
            config('session.xsrf_cookie') ?: 'XSRF-TOKEN',
            $request->session()->token(),
            $this->availableAt(60 * $config['lifetime']),
            $config['path'],
            $config['domain'],
            $config['secure'],
            false,
            false,
            $config['same_site'] ?? null,
            $config['partitioned'] ?? false
        );
    }
}
