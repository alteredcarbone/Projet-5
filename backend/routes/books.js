const express = require('express');
const router = express.Router();

const auth = require ('../middleware/auth');
const multer = require('../middleware/multer-config');

const bookCtrl = require("../controllers/books");

router.post('/', auth, multer, bookCtrl.createBook);
router.delete ('/:id', auth ,multer,  bookCtrl.deleteBook);
router.post('/:id/rating', auth, bookCtrl.addRating);
router.put('/:id', auth ,multer, bookCtrl.updateBook);
router.get('/bestrating', bookCtrl.getBestRated);
router.get('/:id', bookCtrl.getOneBook);
router.get('/',   bookCtrl.getallBook);

module.exports = router;