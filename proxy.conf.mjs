try {
  process.loadEnvFile('.env');
} catch {
  // Sin archivo .env se usa la dirección por defecto.
}

export default {
  '/api': {
    target: process.env['API_PROXY_TARGET'] ?? 'http://localhost:8080',
    changeOrigin: true,
    pathRewrite: { '^/api': '' },
  },
};
