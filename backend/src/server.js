import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const PORT = process.env.PORT || 3000;

async function arrancar() {
    if (!process.env.MONGODB_URI) {
        throw new Error('Falta MONGODB_URI en .env');
    }
    if (!process.env.JWT_SECRET) {
        throw new Error('Falta JWT_SECRET en .env');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB local conectado');

    app.listen(PORT, () => {
        console.log(`API Tutorías Laguna en http://localhost:${PORT}`);
    });
}

arrancar().catch((err) => {
    console.error('No se pudo iniciar: ', err.message);
    process.exit(1);
});
