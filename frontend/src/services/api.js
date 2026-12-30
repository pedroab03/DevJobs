const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function apiFetch(path, { token, ...options } = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Não foi possível conectar à API. Confira se ela está rodando.');
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.erro || 'Algo deu errado. Tente novamente.');
  }

  return data;
}

export function buscarVagas(busca = '') {
  const query = busca.trim() ? `?busca=${encodeURIComponent(busca.trim())}` : '';
  return apiFetch(`/api/vagas${query}`);
}

export function loginEmpresa(email, senha) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  });
}

export function criarVaga(token, vaga) {
  return apiFetch('/api/vagas', {
    method: 'POST',
    token,
    body: JSON.stringify(vaga),
  });
}

export function atualizarVaga(token, id, vaga) {
  return apiFetch(`/api/vagas/${id}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(vaga),
  });
}

export function excluirVaga(token, id) {
  return apiFetch(`/api/vagas/${id}`, {
    method: 'DELETE',
    token,
  });
}
