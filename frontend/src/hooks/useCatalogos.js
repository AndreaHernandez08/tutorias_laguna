import { useEffect, useState } from 'react';
import { getCatalogos } from '../services/api.js';

const VACIO = { materias: [], modalidades: [], campus: [], dias: [] };
let cache = null;

// Trae los enums del backend una sola vez
export function useCatalogos() {
  const [catalogos, setCatalogos] = useState(cache || VACIO);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cache) return;
    getCatalogos()
      .then((data) => {
        cache = data;
        setCatalogos(data);
      })
      .catch((err) => setError(err.message));
  }, []);

  return { catalogos, error };
}
