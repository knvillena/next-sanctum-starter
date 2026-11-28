<?php

use App\Http\Middleware\EnsureXhr;
use App\Http\Middleware\PrefixedXsrfCookie;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Cookie-based Sanctum auth for the Next.js SPA.
        $middleware->statefulApi();
        $middleware->throttleApi();
        $middleware->web(replace: [PreventRequestForgery::class => PrefixedXsrfCookie::class]);

        $middleware->alias([
            'xhr' => EnsureXhr::class,
        ]);

        // Only reached by non-JSON requests; the SPA always gets a 401 instead.
        $middleware->redirectGuestsTo(fn () => config('app.frontend_url').'/login');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
