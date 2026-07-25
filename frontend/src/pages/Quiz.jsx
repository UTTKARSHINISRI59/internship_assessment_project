import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const letterFromOption = (option, index) => {
    const match = option.match(/^([A-D])\)/);
    return match ? match[1] : String.fromCharCode(65 + index); // fallback: A, B, C...
};

const Quiz = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(location.state?.quiz || null);
    const [loading, setLoading] = useState(!location.state?.quiz);
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    // fallback: if the page was opened directly (no state passed), fetch it from history
    useEffect(() => {
        if (quiz) return;

        const fetchQuiz = async () => {
            try {
                const res = await api.get("/quizzes");
                const found = res.data.data.find((q) => q._id === id);
                if (!found) {
                    setError("Quiz not found. It may have been deleted.");
                } else {
                    setQuiz(found);
                }
            } catch (err) {
                console.log(err);
                setError("Could not load this quiz.");
            } finally {
                setLoading(false);
            }
        };

        fetchQuiz();
    }, [id, quiz]);

    const selectAnswer = (questionIndex, letter) => {
        setAnswers((prev) => ({ ...prev, [questionIndex]: letter }));
    };

    const handleSubmit = async () => {
        setError("");

        if (Object.keys(answers).length < quiz.questions.length) {
            setError("Please answer every question before submitting.");
            return;
        }

        setSubmitting(true);
        try {
            const orderedAnswers = quiz.questions.map((_, i) => answers[i]);
            const res = await api.post(`/quiz/${id}/submit`, { answers: orderedAnswers });
            setResult(res.data.data);
        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Failed to submit answers.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <Loader label="Loading quiz..." />;
    if (error && !quiz) {
        return (
            <div className="max-w-md mx-auto mt-16 text-center">
                <p className="text-sm text-red-600 mb-4">{error}</p>
                <button
                    onClick={() => navigate("/")}
                    className="text-sm text-indigo-600 hover:underline"
                >
                    Go back and create a new quiz
                </button>
            </div>
        );
    }
    if (!quiz) return null;

    return (
        <div className="max-w-2xl mx-auto mt-8 px-4 pb-16">
            <h1 className="text-2xl font-semibold text-gray-800 mb-1 capitalize">{quiz.topic}</h1>
            <p className="text-sm text-gray-500 mb-6">{quiz.questions.length} questions</p>

            {result && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4 mb-6">
                    <p className="text-lg font-semibold text-indigo-700">
                        Score: {result.score} / {result.total}
                    </p>
                </div>
            )}

            <div className="space-y-5">
                {quiz.questions.map((q, qIndex) => {
                    const selected = answers[qIndex];
                    const showAnswer = !!result;

                    return (
                        <div key={qIndex} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                            <p className="font-medium text-gray-800 mb-3">
                                {qIndex + 1}. {q.question}
                            </p>
                            <div className="space-y-2">
                                {q.options.map((option, oIndex) => {
                                    const letter = letterFromOption(option, oIndex);
                                    const isSelected = selected === letter;
                                    const isCorrect = q.correctAnswer.toUpperCase() === letter;

                                    let styles = "border-gray-200 hover:bg-gray-50";
                                    if (showAnswer && isCorrect) {
                                        styles = "border-green-400 bg-green-50";
                                    } else if (showAnswer && isSelected && !isCorrect) {
                                        styles = "border-red-300 bg-red-50";
                                    } else if (!showAnswer && isSelected) {
                                        styles = "border-indigo-500 bg-indigo-50";
                                    }

                                    return (
                                        <button
                                            key={letter}
                                            type="button"
                                            disabled={showAnswer}
                                            onClick={() => selectAnswer(qIndex, letter)}
                                            className={`w-full text-left text-sm px-3 py-2 border rounded-lg transition-colors ${styles}`}
                                        >
                                            {option}
                                        </button>
                                    );
                                })}
                            </div>

                            {showAnswer && (
                                <p className="text-xs text-gray-500 mt-3 bg-gray-50 rounded-lg px-3 py-2">
                                    {q.explanation}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2 mt-4">
                    {error}
                </p>
            )}

            {!result ? (
                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="mt-6 w-full bg-indigo-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                >
                    {submitting ? "Submitting..." : "Submit Answers"}
                </button>
            ) : (
                <button
                    onClick={() => navigate("/")}
                    className="mt-6 w-full bg-gray-800 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-gray-900 transition-colors"
                >
                    Create Another Quiz
                </button>
            )}
        </div>
    );
};

export default Quiz;
