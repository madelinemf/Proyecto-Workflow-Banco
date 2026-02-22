import api from '../config/axios';

// Puedes usar /clientes/ (devuelve los Cliente con su id)
export async function fetchClientes() {
  const { data } = await api.get('/clientes/');
  return data; // array de clientes
}
