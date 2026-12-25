const express = require('express');
const { Op } = require('sequelize');
const path = require('path');
const { sequelize, Game } = require('./src/database');

const app = express();
const port = 3000;
const webDirectory = path.join(__dirname, '..', 'web');
const gameFields = ['name', 'genre', 'description'];

app.use(express.json());

function parseGameId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Некорректный ID игры' });
  }
  req.gameId = id;
  next();
}

function gameInput(body = {}) {
  return Object.fromEntries(
    gameFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]])
  );
}

app.get('/', (req, res) => res.sendFile(path.join(webDirectory, 'index.html')));
app.get('/style.css', (req, res) => res.sendFile(path.join(webDirectory, 'style.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(webDirectory, 'script.js')));
app.get('/api/games', async (req, res) => {
  const { page, search = '', genre = '' } = req.query;
  const where = {};
  if (typeof search !== 'string' || typeof genre !== 'string') {
    return res.status(400).json({ error: 'Некорректный фильтр' });
  }
  if (genre) where.genre = genre;
  if (search.trim()) {
    const text = search.trim().replace(/[\\%_]/g, '\\$&');
    where.name = { [Op.iLike]: `%${text}%` };
  }
  if (page === undefined) {
    return res.json(await Game.findAll({ where, order: [['id', 'ASC']] }));
  }
  const limit = 8;
  const offset = (Number(page) - 1) * limit;
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isInteger(Number(page))) {
    return res.status(400).json({ error: 'Некорректный номер страницы' });
  }
  const { rows, count } = await Game.findAndCountAll({
    where, limit, offset, order: [['id', 'DESC']]
  });
  res.json({ games: rows, total: count, pages: Math.ceil(count / limit) });
});

app.get('/games', async (req, res) => {
  const games = await Game.findAll({ order: [['id', 'ASC']] });
  res.json(games);
});

app.get('/games/:id', parseGameId, async (req, res) => {
  const game = await Game.findByPk(req.gameId);
  if (!game) return res.status(404).json({ error: 'Игра не найдена' });
  res.json(game);
});

app.post('/games', async (req, res) => {
  const game = await Game.create(gameInput(req.body));
  res.status(201).json(game);
});

app.patch('/games/:id', parseGameId, async (req, res) => {
  const game = await Game.findByPk(req.gameId);
  if (!game) return res.status(404).json({ error: 'Игра не найдена' });

  await game.update(gameInput(req.body));
  res.json(game);
});

app.delete('/games/:id', parseGameId, async (req, res) => {
  const game = await Game.findByPk(req.gameId);
  if (!game) return res.status(404).json({ error: 'Игра не найдена' });

  await game.destroy();
  res.status(204).end();
});

app.use((error, req, res, next) => {
  if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ error: error.errors.map((item) => item.message) });
  }

  console.error(error);
  res.status(500).json({ error: 'Ошибка сервера' });
});

sequelize.authenticate()
  .then(() => app.listen(port, () => console.log(`Сервер запущен: http://localhost:${port}`)))
  .catch((error) => {
    console.error('Нет подключения к PostgreSQL:', error.message);
    process.exitCode = 1;
  });
