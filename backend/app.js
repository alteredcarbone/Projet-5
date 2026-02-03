const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');

const booksRoutes = require('./routes/books');
const authRoutes = require('./routes/user');

require('dotenv').config();
console.log('JWT_SECRET:', process.env.JWT_SECRET);



mongoose.connect(process.env.MONGO_URI, {})
    .then(() => console.log('Connexion à MongoDB réussie !'))
    .catch(err => console.error('Connexion à MongoDB échouée !', err));

const app = express();

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content, Accept, Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    next();
});

app.use((req, res, next) => {
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

app.use(bodyParser.json());

app.use('/image', express.static(path.join(__dirname, 'image')));

app.use('/api/books', booksRoutes);
app.use('/api/auth', authRoutes);

module.exports = app;