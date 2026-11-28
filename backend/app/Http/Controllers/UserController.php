<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Example permission-gated, paginated endpoint. Copy this shape for new resources.
 */
class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->with('roles:id,name')
            ->when($request->string('search')->trim()->value(), function ($query, string $search) {
                $query->whereAny(['name', 'username', 'email'], 'like', "%{$search}%");
            })
            ->orderBy('name')
            ->paginate(min(max($request->integer('per_page', 15), 1), 100))
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name'),
                'last_login_at' => $user->last_login_at?->toIso8601String(),
            ]);

        return response()->json($users);
    }
}
