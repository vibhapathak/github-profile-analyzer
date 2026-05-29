const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const profileRoutes = require('./routes/profileRoutes');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({
    service: 'GitHub Profile Analyzer API',
    version: '1.0.0',
    endpoints: {
      analyze:   'POST   /api/profiles/analyze/:username',
      listAll:   'GET    /api/profiles?page=1&limit=10',
      getOne:    'GET    /api/profiles/:username',
      delete:    'DELETE /api/profiles/:username',
    },
  });
});

app.use('/api/profiles', profileRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});