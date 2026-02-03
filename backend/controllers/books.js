const Thing = require("../models/books");
const fs = require("fs");

exports.createThing = (req, res) => {
   const thingObject = JSON.parse(req.body.book);
   delete thingObject._id;
   delete thingObject._userId;
   const thing = new Thing({
       ...thingObject,
       userId: req.auth.userId,
       imageUrl: `${req.protocol}://${req.get('host')}/image/${req.file.filename}`
   });

   thing.save()
    .then(() => {res.status(201).json({message: 'Objet enregistré'})})
       .catch(error => {res.status(400).json({error})});

};

exports.getOneThing = (req, res) => {
    Thing.findOne({_id: req.params.id})
        .then(thing => res.status(200).json(thing))
        .catch(error => res.status(404).json({error}));
};

exports.getallThing = (req, res) => {
    Thing.find()
        .then(things => res.status(200).json(things))
        .catch(error => res.status(400).json({error}));
};

exports.updateThing = (req, res) => {
    const thingObject = req.file ? {
        ...JSON.parse(req.body.book),
        imageUrl : `${req.protocol}://${req.get('host')}/image/${req.file.filename}`
    }
    : { ...req.body };
    delete thingObject._userId;

    Thing.findOne({_id: req.params.id})
        .then(thing => {
            if (!thing) {
                return res.status(404).json({ message : 'livre non trouvé'});
            }
            if (thing.userId !== req.auth.userId) {
                return res.status(403).json({message : 'Requête non autorisée'});
            }

            Thing.updateOne({ _id: req.params.id }, {...thingObject, _id: req.params.id})
                .then(() => res.status(200).json({message : 'Livre modifié'}))
                .catch(error => res.status(400).json({error}));
        })
        .catch(error => res.status(500).json({error}));
}

exports.deleteThing = (req, res) => {
    Thing.findOne({_id: req.params.id})
        .then(thing => {
            if (!thing) {
                return res.status(404).json({error: "Livre non trouvé"});
            }
            if (thing.userId !== req.auth.userId) {
                return res.status(403).json({ message: 'Requête non autorisée'})
            }

            const filename = thing.imageUrl.split('/image/')[1];
            if (filename) {
                fs.unlink(`image/${filename}`, (err) => {
                    if (err) {
                        return res.status(500).json({error: err});
                    }
                    Thing.deleteOne({_id: req.params.id})
                        .then(() => res.status(200).json({ message : 'Livre Supprimé' }))
                        .catch(error => res.status(400).json({error}));
                });
            } else {
                Thing.deleteOne({_id: req.params.id})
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

    Thing.findOne({_id: req.params.id})
        .then(thing => {
            if (!thing) {
                return res.status(400).json({message : 'Livre non trouvé'})
            }

            const alreadyRated = thing.ratings.find(r => r.userId === req.auth.userId);
            if (alreadyRated) {
                return res.status(400).json({message : 'Vous avez déjà noté ce livre'});
            }

            if (!thing.ratings) {
                thing.ratings = [];
            }

            thing.ratings.push({ userId: req.auth.userId, grade: rating});

            const sum = thing.ratings.reduce((acc, r) => acc + r.grade, 0);
            thing.averageRating = sum / thing.ratings.length;

            return thing.save()
                .then( updated => res.status(200).json(updated))
            .catch(error => res.status(400).json({error}));
        })
        .catch(error => {
            console.error('addRating error:', error);
            res.status(500).json({ error: error.message || error });
        });
}

exports.getBestRated = (req, res) => {
    Thing.find()
    .sort({ averageRating: -1 })
    .limit(3)
    .then(books => res.status(200).json(books))
    .catch(error => res.status(400).json({ error }));}