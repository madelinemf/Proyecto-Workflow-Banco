import api from '../config/axios';

export async function listReclamos() {
    const { data } = await api.get('/reclamos/');
    return data;
}

export async function createReclamo(payload) {
    const { data } = await api.post('/reclamos/', payload);
    return data;
}

export async function getReclamo(id) {
    const { data } = await api.get(`/reclamos/${id}/`);
    return data;
}

export async function atenderReclamo(id, payload) {
    // payload: { estado, resolucion }
    const { data } = await api.patch(`/reclamos/${id}/atender/`, payload);
    return data;
}
