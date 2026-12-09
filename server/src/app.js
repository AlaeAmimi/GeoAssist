const express = require('express');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');
const AppError = require('./utils/AppError');
const authRoutes = require('./routes/auth.routes');
const secteurRoutes = require('./routes/secteur.routes');
const siteRoutes = require('./routes/site.routes');
const interventionRoutes = require('./routes/intervention.routes');
const technicienRoutes = require('./routes/technicien.routes');
const statistiqueRoutes = require('./routes/statistique.routes');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/secteurs', secteurRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/techniciens', technicienRoutes);
app.use('/api/statistiques', statistiqueRoutes);

app.use((req, res, next) => next(new AppError('Route not found', 404)));
app.use(errorHandler);

module.exports = app;