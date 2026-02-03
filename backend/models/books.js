const mongoose = require('mongoose');

const BookSchema = mongoose.Schema({
     userId: { type: String, required: true },
     title: { type: String, required: true },
     author: { type: String, required: true },
     imageUrl: { type: String, required: true},
     year: { type: Number, required: true },
     genre: { type: String, required: true },
     ratings: { type: [{ userId: String, grade: Number }], default: [] },
     averageRating: { type: Number, default: 0 },

});

BookSchema.set('toJSON', {
     transform: (doc, ret) => {
          ret.id = ret._id.toString();
          delete ret.__v;
          return ret;
     }
});


module.exports = mongoose.model('Thing', BookSchema);