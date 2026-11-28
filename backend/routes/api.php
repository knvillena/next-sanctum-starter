<?php

use App\Http\Controllers\AuthenticationController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware('xhr')->group(function () {
    Route::get('/auth', [AuthenticationController::class, 'show']);
    Route::post('/login', [AuthenticationController::class, 'store'])->middleware('throttle:login');
    Route::post('/logout', [AuthenticationController::class, 'destroy'])->middleware('auth:sanctum');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/users', [UserController::class, 'index'])->middleware('can:view users');
    });
});
