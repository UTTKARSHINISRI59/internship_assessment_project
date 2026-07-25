const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    options: { type: [String], required: true },   // e.g. ["A) ...", "B) ...", "C) ...", "D) ..."]
    correctAnswer: { type: String, required: true }, // e.g. "B"
    explanation: { type: String, required: true }
}, { _id: false });

const quizSchema = new mongoose.Schema({
    topic: {
        type: String,
        required: true
    },
    questions: {
        type: [questionSchema],
        required: true
    },
    // filled in later when the user submits their answers
    userAnswers: {
        type: [String],
        default: []
    },
    score: {
        type: Number,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("quiz", quizSchema);
