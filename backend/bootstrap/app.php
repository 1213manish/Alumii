<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->api(prepend: [
            \Illuminate\Http\Middleware\HandleCors::class,
        ]);

        $middleware->alias([
            'auth'          => \Tymon\JWTAuth\Http\Middleware\Authenticate::class,
            'auth.optional' => \Tymon\JWTAuth\Http\Middleware\AuthenticateAndRenew::class,
            'role'          => \App\Http\Middleware\RoleMiddleware::class,
        ]);

        $middleware->throttleApi('60,1');
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (\Throwable $e, $request) {
            if ($request->is('api/*')) {
                if ($e instanceof \Illuminate\Validation\ValidationException) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Validation failed',
                        'errors'  => $e->errors(),
                    ], 422);
                }
                if ($e instanceof \Illuminate\Auth\AuthenticationException) {
                    return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);
                }
                if ($e instanceof \Symfony\Component\HttpKernel\Exception\NotFoundHttpException) {
                    return response()->json(['success' => false, 'message' => 'Resource not found'], 404);
                }
                if ($e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException) {
                    return response()->json(['success' => false, 'message' => 'Record not found'], 404);
                }
                if (config('app.debug')) {
                    return response()->json([
                        'success'   => false,
                        'message'   => $e->getMessage(),
                        'exception' => get_class($e),
                        'trace'     => $e->getTraceAsString(),
                    ], 500);
                }
                return response()->json(['success' => false, 'message' => 'Server error'], 500);
            }
        });
    })
    ->create();
