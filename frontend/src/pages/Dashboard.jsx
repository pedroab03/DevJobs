import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { atualizarVaga, buscarVagas, criarVaga, excluirVaga } from '../services/api';

const FORM_VAZIO = {
  titulo: '',
  tipo: 'remoto',
  tecnologias: '',
  salario: '',
  cidade: '',
  estado: '',
  cep: '',
  descricao: '',
};

export default function Dashboard() {
  const { isLoggedIn, empresa, token, logout } = useAuth();
  const [vagas, setVagas] = useState([]);
  const [form, setForm] = useState(FORM_VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const todas = await buscarVagas();
      setVagas(todas.filter((vaga) => vaga.empresa_id === empresa?.id));
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, [empresa?.id]);

  useEffect(() => {
    if (isLoggedIn) carregar();
  }, [isLoggedIn, carregar]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  function mudarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  function editar(vaga) {
    setEditandoId(vaga.id);
    setForm({
      titulo: vaga.titulo || '',
      tipo: vaga.tipo || 'remoto',
      tecnologias: vaga.tecnologias || '',
      salario: vaga.salario || '',
      cidade: vaga.cidade || '',
      estado: vaga.estado || '',
      cep: vaga.cep || '',
      descricao: vaga.descricao || '',
    });
    setErro('');
    setSucesso('');
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setForm(FORM_VAZIO);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setSalvando(true);

    try {
      if (editandoId) {
        await atualizarVaga(token, editandoId, form);
        setSucesso('Vaga atualizada com sucesso.');
      } else {
        await criarVaga(token, form);
        setSucesso('Vaga criada com sucesso.');
      }
      cancelarEdicao();
      await carregar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir(vaga) {
    if (!window.confirm(`Excluir a vaga "${vaga.titulo}"?`)) return;
    setErro('');
    setSucesso('');

    try {
      await excluirVaga(token, vaga.id);
      setSucesso('Vaga excluída com sucesso.');
      if (editandoId === vaga.id) cancelarEdicao();
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <h1>Olá, {empresa?.nome}</h1>
        <button type="button" onClick={logout} className="btn">
          Sair
        </button>
      </div>

      {erro && <p className="form-error" role="alert">{erro}</p>}
      {sucesso && <p className="form-success" role="status">{sucesso}</p>}

      <form className="auth-form dashboard__form" onSubmit={handleSubmit}>
        <h2>{editandoId ? 'Editar vaga' : 'Nova vaga'}</h2>

        <label htmlFor="titulo">Título</label>
        <input id="titulo" value={form.titulo} onChange={(e) => mudarCampo('titulo', e.target.value)} required />

        <label htmlFor="tipo">Tipo</label>
        <select id="tipo" value={form.tipo} onChange={(e) => mudarCampo('tipo', e.target.value)}>
          <option value="remoto">Remoto</option>
          <option value="presencial">Presencial</option>
          <option value="hibrido">Híbrido</option>
        </select>

        <label htmlFor="tecnologias">Tecnologias (separadas por vírgula)</label>
        <input id="tecnologias" value={form.tecnologias} onChange={(e) => mudarCampo('tecnologias', e.target.value)} placeholder="React,Node.js,SQL" />

        <label htmlFor="salario">Salário</label>
        <input id="salario" value={form.salario} onChange={(e) => mudarCampo('salario', e.target.value)} placeholder="R$ 6.000 – R$ 9.000" />

        <label htmlFor="cidade">Cidade</label>
        <input id="cidade" value={form.cidade} onChange={(e) => mudarCampo('cidade', e.target.value)} />

        <label htmlFor="estado">Estado (UF)</label>
        <input id="estado" value={form.estado} maxLength={2} onChange={(e) => mudarCampo('estado', e.target.value.toUpperCase())} />

        <label htmlFor="descricao">Descrição</label>
        <textarea id="descricao" value={form.descricao} onChange={(e) => mudarCampo('descricao', e.target.value)} rows={4} />

        <button type="submit" className="btn btn--primary" disabled={salvando}>
          {salvando ? 'Salvando…' : editandoId ? 'Salvar alterações' : 'Criar vaga'}
        </button>
        {editandoId && (
          <button type="button" className="btn" onClick={cancelarEdicao}>
            Cancelar edição
          </button>
        )}
      </form>

      <h2 className="dashboard__subtitle">Minhas vagas</h2>
      {carregando ? (
        <p>Carregando vagas…</p>
      ) : vagas.length === 0 ? (
        <p>Nenhuma vaga cadastrada ainda. Crie a primeira no formulário acima.</p>
      ) : (
        <table className="dashboard__table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Tipo</th>
              <th>Salário</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {vagas.map((vaga) => (
              <tr key={vaga.id}>
                <td>{vaga.titulo}</td>
                <td>{vaga.tipo}</td>
                <td>{vaga.salario}</td>
                <td className="dashboard__actions">
                  <button type="button" className="btn" onClick={() => editar(vaga)}>
                    Editar
                  </button>
                  <button type="button" className="btn btn--danger" onClick={() => handleExcluir(vaga)}>
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
