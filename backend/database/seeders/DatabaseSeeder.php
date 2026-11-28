<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $viewUsers = Permission::findOrCreate('view users', 'web');

        Role::findOrCreate(User::SUPER_ADMIN_ROLE, 'web');
        Role::findOrCreate('User', 'web')->syncPermissions([$viewUsers]);

        if (app()->isProduction()) {
            return;
        }

        User::factory()->create([
            'name' => 'Admin',
            'username' => 'admin',
            'email' => 'admin@example.com',
        ])->assignRole(User::SUPER_ADMIN_ROLE);

        User::factory()->create([
            'name' => 'Test User',
            'username' => 'test',
            'email' => 'test@example.com',
        ])->assignRole('User');
    }
}
