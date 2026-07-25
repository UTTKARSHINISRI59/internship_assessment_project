const express = require("express");
const { generateQuiz, submitAnswers, getAllQuizzes, deleteAllQuizzes } = require("../controller/quizController");

const router = express.Router();

router.post("/quiz", generateQuiz);            // body: { topic, numQuestions }
router.post("/quiz/:id/submit", submitAnswers); // body: { answers: ["A","B",...] }
router.get("/quizzes", getAllQuizzes);
router.delete("/quizzes", deleteAllQuizzes);

module.exports = router;
