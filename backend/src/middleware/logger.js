// Logger propio: imprime fecha, método, ruta, status y duración
export function logger(req, res, next) {
    const inicio = Date.now();
    res.on('finish', () => {
        const stamp = new Date().toISOString();
        console.log(`${stamp} ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`);
    });
    next();
}
