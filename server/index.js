require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const connectDB = require('./db');

const app = express();
app.use(express.json({ limit: '1mb' }));

app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/users'));
app.use('/api', require('./routes/communities'));
app.use('/api', require('./routes/posts'));
app.use('/api', require('./routes/feed'));
app.use('/api', require('./routes/votes'));
app.use('/api', require('./routes/comments'));
app.use('/api', require('./routes/search'));
app.use('/api', require('./routes/summary'));

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Not found' });
});

const clientBuild = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get('/{*any}', (req, res) => res.sendFile(path.join(clientBuild, 'index.html')));
}

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((error) => {
    console.error('Database connection error:', error.message);
    process.exit(1);
  });
