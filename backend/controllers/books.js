const Book = require("../models/books");
const fs = require("fs");

exports.createBook = (req, res) => {
   const bookObject = JSON.parse(req.body.book);
   delete bookObject._id;
   delete bookObject._userId;
   const book = new Book({
       ...bookObject,
       userId: req.auth.userId,
       imageUrl: `${req.protocol}://${req.get('host')}/image/${req.file.filename}`
   });

    book.save()
    .then(() => {res.status(201).json({message: 'Objet enregistré'})})
       .catch(error => {res.status(400).json({error})});

};

exports.getOneBook = (req, res) => {
    Book.findOne({_id: req.params.id})
        .then(book => res.status(200).json(book))
        .catch(error => res.status(404).json({error}));
};

exports.getallBook = (req, res) => {
    Book.find()
        .then(books => res.status(200).json(books))
        .catch(error => res.status(400).json({error}));
};

exports.updateBook = (req, res) => {
    const bookObject = req.file ? {
        ...JSON.parse(req.body.book),
        imageUrl : `${req.protocol}://${req.get('host')}/image/${req.file.filename}`
    }
    : { ...req.body };
    delete bookObject._userId;

    Book.findOne({_id: req.params.id})
        .then(book => {
            if (!book) {
                return res.status(404).json({ message : 'livre non trouvé'});
            }
            if (book.userId !== req.auth.userId) {
                return res.status(403).json({message : 'Requête non autorisée'});
            }

            Book.updateOne({ _id: req.params.id }, {...bookObject, _id: req.params.id})
                .then(() => res.status(200).json({message : 'Livre modifié'}))
                .catch(error => res.status(400).json({error}));
        })
        .catch(error => res.status(500).json({error}));
}

exports.deleteBook = (req, res) => {
    Book.findOne({_id: req.params.id})
        .then(book => {
            if (!book) {
                return res.status(404).json({error: "Livre non trouvé"});
            }
            if (book.userId !== req.auth.userId) {
                return res.status(403).json({ message: 'Requête non autorisée'})
            }

            const filename = book.imageUrl.split('/image/')[1];
            if (filename) {
                fs.unlink(`image/${filename}`, (err) => {
                    if (err) {
                        return res.status(500).json({error: err});
                    }
                    Book.deleteOne({_id: req.params.id})
                        .then(() => res.status(200).json({ message : 'Livre Supprimé' }))
                        .catch(error => res.status(400).json({error}));
                });
            } else {
                Book.deleteOne({_id: req.params.id})
                    .then(() => res.status(200).json({ message : 'Livre Supprimé' }))
                    .catch(error => res.status(400).json({error}));
            }
        })
        .catch(error => res.status(500).json({error}));
}

exports.addRating = (req, res) => {
    const rating = Number(req.body.rating);

    if (isNaN(rating) || rating < 0 || rating > 5) {
        return res.status(400).json({error: 'La note doit être entre 0 et 5'});
    }

    Book.findOne({_id: req.params.id})
        .then(book => {
            if (!book) {
                return res.status(400).json({message : 'Livre non trouvé'})
            }

            const alreadyRated = book.ratings.find(r => r.userId === req.auth.userId);
            if (alreadyRated) {
                return res.status(400).json({message : 'Vous avez déjà noté ce livre'});
            }

            if (!book.ratings) {
                book.ratings = [];
            }

            book.ratings.push({ userId: req.auth.userId, grade: rating});

            const sum = book.ratings.reduce((acc, r) => acc + r.grade, 0);
            book.averageRating = sum / book.ratings.length;

            book.averageRating = Math.round(book.averageRating * 10) / 10;

            return book.save()
                .then( updated => res.status(200).json(updated))
            .catch(error => res.status(400).json({error}));
        })
        .catch(error => {
            console.error('addRating error:', error);
            res.status(500).json({ error: error.message || error });
        });
}

exports.getBestRated = (req, res) => {
    Book.find()
    .sort({ averageRating: -1 })
    .limit(3)
    .then(books => res.status(200).json(books))
    .catch(error => res.status(400).json({ error }));}