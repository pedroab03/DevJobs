import { useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import { buscarVagas } from '../services/api';

export default function Home() {
  const [busca, setBusca] = useState('');
  const [vagas, setVagas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    const timer = setTimeout(async () => {
      setCarregando(true);
      setErro('');
      try {
        const dados = await buscarVagas(busca);
        if (ativo) setVagas(dados);
      } catch (e) {
        if (ativo) {
          setVagas([]);
          setErro(e.message);
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }, 300);

    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [busca, tentativa]);

  const contagem = !busca.trim()
    ? `${vagas.length} vagas disponíveis`
    : `${vagas.length} vaga(s) encontrada(s) para "${busca}"`;

  return (
    <>
      <SearchBar value={busca} onChange={setBusca} />
      <section className="jobs-section">
        <h2 className="sr-only">Lista de vagas</h2>
        {carregando ? (
          <p className="result-count" aria-live="polite">Carregando vagas…</p>
        ) : erro ? (
          <div className="form-error" role="alert">
            <p>{erro}</p>
            <button type="button" className="btn btn--primary" onClick={() => setTentativa((t) => t + 1)}>
              Tentar de novo
            </button>
          </div>
        ) : (
          <>
            <p className="result-count" aria-live="polite">{contagem}</p>
            <div className="jobs-grid">
              {vagas.length === 0 ? (
                <p className="empty-msg">Nenhuma vaga encontrada.</p>
              ) : (
                vagas.map((vaga) => <JobCard key={vaga.id} vaga={vaga} />)
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}
