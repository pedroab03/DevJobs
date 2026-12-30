const { Router } = require('express');
const router = Router();

const db = require('../database/db');
const auth = require('../middleware/auth.middleware');

const TIPOS_VALIDOS = ['remoto', 'presencial', 'hibrido'];

router.get('/', (req, res) => {
  const busca = (req.query.busca || '').trim();

  const vagas = busca
    ? db.prepare(`
        SELECT v.*, e.nome AS empresa_nome
        FROM vagas v
        JOIN empresas e ON e.id = v.empresa_id
        WHERE v.titulo LIKE ? OR e.nome LIKE ? OR v.tecnologias LIKE ? OR v.cidade LIKE ?
        ORDER BY v.created_at DESC
      `).all(`%${busca}%`, `%${busca}%`, `%${busca}%`, `%${busca}%`)
    : db.prepare(`
        SELECT v.*, e.nome AS empresa_nome
        FROM vagas v
        JOIN empresas e ON e.id = v.empresa_id
        ORDER BY v.created_at DESC
      `).all();

  res.json(vagas);
});

router.post('/', auth, (req, res) => {
  // O ID da empresa logada vem do token JWT, nunca do body.
  const empresa_id = req.empresa.id;
  const { titulo, tipo, tecnologias, salario, cep, cidade, estado, descricao } = req.body;

  if (!titulo || !tipo) {
    return res.status(400).json({ erro: 'Campos obrigatórios: titulo, tipo' });
  }

  if (!TIPOS_VALIDOS.includes(tipo)) {
    return res.status(400).json({ erro: `Tipo inválido. Use: ${TIPOS_VALIDOS.join(', ')}` });
  }

  const result = db.prepare(`
    INSERT INTO vagas (titulo, empresa_id, tipo, tecnologias, salario, cep, cidade, estado, descricao)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(titulo, empresa_id, tipo, tecnologias || '', salario || '', cep || '', cidade || '', estado || '', descricao || '');

  const vaga = db.prepare('SELECT * FROM vagas WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(vaga);
});

router.get('/:id', (req, res) => {
  const vaga = db.prepare(`
    SELECT v.*, e.nome AS empresa_nome
    FROM vagas v
    JOIN empresas e ON e.id = v.empresa_id
    WHERE v.id = ?
  `).get(req.params.id);

  if (!vaga) {
    return res.status(404).json({ erro: 'Vaga não encontrada' });
  }

  res.json(vaga);
});

router.put('/:id', auth, (req, res) => {
  const { id } = req.params;
  const existente = db.prepare('SELECT * FROM vagas WHERE id = ?').get(id);

  if (!existente) {
    return res.status(404).json({ erro: 'Vaga não encontrada' });
  }

  // Só a empresa dona da vaga pode editá-la.
  if (existente.empresa_id !== req.empresa.id) {
    return res.status(403).json({ erro: 'Você não tem permissão para editar esta vaga' });
  }

  const { titulo, tipo, tecnologias, salario, cep, cidade, estado, descricao } = req.body;

  if (titulo !== undefined && !String(titulo).trim()) {
    return res.status(400).json({ erro: 'O título não pode ficar vazio' });
  }

  if (tipo !== undefined && !TIPOS_VALIDOS.includes(tipo)) {
    return res.status(400).json({ erro: `Tipo inválido. Use: ${TIPOS_VALIDOS.join(', ')}` });
  }

  db.prepare(`
    UPDATE vagas SET
      titulo = COALESCE(?, titulo),
      tipo = COALESCE(?, tipo),
      tecnologias = COALESCE(?, tecnologias),
      salario = COALESCE(?, salario),
      cep = COALESCE(?, cep),
      cidade = COALESCE(?, cidade),
      estado = COALESCE(?, estado),
      descricao = COALESCE(?, descricao)
    WHERE id = ? AND empresa_id = ?
  `).run(
    titulo ?? null,
    tipo ?? null,
    tecnologias ?? null,
    salario ?? null,
    cep ?? null,
    cidade ?? null,
    estado ?? null,
    descricao ?? null,
    id,
    req.empresa.id
  );

  const atualizada = db.prepare('SELECT * FROM vagas WHERE id = ?').get(id);
  res.json(atualizada);
});

router.delete('/:id', auth, (req, res) => {
  const { id } = req.params;
  const empresa_id = req.empresa.id;

  const result = db.prepare('DELETE FROM vagas WHERE id = ? AND empresa_id = ?').run(id, empresa_id);

  if (result.changes === 0) {
    return res.status(404).json({ erro: 'Vaga não encontrada ou você não tem permissão para excluí-la' });
  }

  res.status(204).send();
});

module.exports = router;
