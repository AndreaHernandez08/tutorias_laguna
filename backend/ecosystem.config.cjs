// Configuración de PM2 para producción (OCI)
// Uso: pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'tutorias-api',
      script: 'src/server.js',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
