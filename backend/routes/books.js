const express = require('express');
const router = express.Router();

const auth = require ('../middleware/auth');
const multer = require('../middleware/multer-config');

const bookCtrl = require("../controllers/books");

router.post('/', auth, multer, bookCtrl.createThing);
router.delete ('/:id', auth ,multer,  bookCtrl.deleteThing);
router.post('/:id/rating', auth, bookCtrl.addRating);
router.put('/:id', auth ,multer, bookCtrl.updateThing);
router.get('/bestrating', bookCtrl.getBestRated);
router.get('/:id', bookCtrl.getOneThing);
router.get('/',   bookCtrl.getallThing);

module.exports = router;