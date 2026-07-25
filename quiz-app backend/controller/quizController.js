const OpenAI = require("openai");
const Quiz = require("../models/quiz");

const generateQuiz = async (req, res) => {
    try {
        // created here (not at top of file) so it runs after dotenv.config() has loaded env vars
        const client = new OpenAI({
            apiKey: process.env.OPENAI_KEY?.trim(),
            baseURL: "https://openrouter.ai/api/v1"
        });

        const { topic, numQuestions } = req.body;

        if (!topic) {
            return res.status(400).json({
                success: false,
                message: "topic is required"
            });
        }

        const count = numQuestions || 5;

        const response = await client.chat.completions.create({
            model: "openai/gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `You are a quiz generator for beginner students. Given a topic, create multiple choice questions.
Respond ONLY with valid JSON, no markdown, no backticks, no extra text. Use exactly this shape:
{
  "questions": [
    {
      "question": "string",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correctAnswer": "A",
      "explanation": "short simple explanation why this is correct"
    }
  ]
}`
                },
                {
                    role: "user",
                    content: `Create ${count} multiple choice questions on: ${topic}`
                }
            ]
        });

        const raw = response.choices[0].message.content;
        const cleaned = raw.replace(/```json|```/g, "").trim();

        let parsed;
        try {
            parsed = JSON.parse(cleaned);
        } catch (parseErr) {
            console.log("failed to parse AI response", parseErr, raw);
            return res.status(500).json({
                success: false,
                message: "AI returned an unexpected format, please try again"
            });
        }

        const quiz = await Quiz.create({
            topic,
            questions: parsed.questions
        });

        res.status(201).json({
            success: true,
            message: "quiz generated",
            data: quiz
        });
    }
    catch (err) {
        console.log("generate quiz error", err);
        res.status(500).json({
            success: false,
            message: "failed to generate quiz"
        });
    }
};

const submitAnswers = async (req, res) => {
    try {
        const { id } = req.params;
        const { answers } = req.body; // e.g. ["A","C","B","D","A"]

        if (!answers || !Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: "answers array is required"
            });
        }

        const quiz = await Quiz.findById(id);
        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "quiz not found"
            });
        }

        let score = 0;
        quiz.questions.forEach((q, i) => {
            if (answers[i] && answers[i].toUpperCase() === q.correctAnswer.toUpperCase()) {
                score++;
            }
        });

        quiz.userAnswers = answers;
        quiz.score = score;
        await quiz.save();

        res.status(200).json({
            success: true,
            message: "answers submitted",
            data: { score, total: quiz.questions.length, quiz }
        });
    }
    catch (err) {
        console.log("submit answers error", err);
        res.status(500).json({
            success: false,
            message: "failed to submit answers"
        });
    }
};

const getAllQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: quizzes.length,
            data: quizzes
        });
    }
    catch (err) {
        console.log("unable to load quizzes", err);
        res.status(500).json({
            success: false,
            message: "unable to get quizzes"
        });
    }
};

const deleteAllQuizzes = async (req, res) => {
    try {
        await Quiz.deleteMany();
        res.status(200).json({
            success: true,
            message: "all quizzes deleted"
        });
    }
    catch (err) {
        console.log("unable to delete quizzes", err);
        res.status(500).json({
            success: false,
            message: "unable to delete quizzes"
        });
    }
};

module.exports = { generateQuiz, submitAnswers, getAllQuizzes, deleteAllQuizzes };
