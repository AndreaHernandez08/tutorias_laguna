import mongoose from 'mongoose';

// Usado por el script de seed
export async function connectDB(uri) {
    if (!uri) throw new Error('Falta MONGODB_URI en .env');
    await mongoose.connect(uri);
    console.log('MongoDB local conectado');
}
