// Production process list: `pm2 start deploy/pm2-ecosystem.config.js`.
// Set cwd to where the app is deployed.
module.exports = {
	apps: [
		{
			name: "next-sanctum-starter-web",
			cwd: "/var/www/html/next-sanctum-starter",
			script: "sh",
			args: "-c 'pnpm start'",
			instances: 1,
			exec_mode: "fork",
			autorestart: true,
			watch: false,
		},
		{
			name: "next-sanctum-starter-queue",
			cwd: "/var/www/html/next-sanctum-starter/backend",
			script: "php",
			args: "artisan queue:work --tries=3",
			instances: 1,
			exec_mode: "fork",
			autorestart: true,
			watch: false,
		},
	],
};
