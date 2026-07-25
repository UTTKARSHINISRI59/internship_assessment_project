import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const History = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadQuizzes = async () => {
        setLoading(true);
        try {
            const res = await api.get("/quizzes");
            setQuizzes(res.data.data);
        } catch (err) {
            console.log(err);
            setError("Could not load quiz history.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadQuizzes();
    }, []);

    const clearHistory = async () => {
        try {
            await api.delete("/quizzes");
            setQuizzes([]);
        } catch (err) {
            console.log(err);
            setError("Could not clear history.");
        }
    };

    if (loading) return <Loader label="Loading history..." />;

    return (
        <div className="max-w-2xl mx-auto mt-8 px-4 pb-16">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold text-gray-800">Quiz History</h1>
                {quizzes.length > 0 && (
                    <button
                        onClick={clearHistory}
                        className="text-xs text-red-600 hover:underline"
                    >
                        Clear all
                    </button>
                )}
            </div>

            {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

            {quizzes.length === 0 ? (
                <p className="text-sm text-gray-500">
                    No quizzes yet. <Link to="/" className="text-indigo-600 hover:underline">Create one.</Link>
                </p>
            ) : (
                <div className="space-y-3">
                    {quizzes.map((quiz) => (
                        <Link
                            key={quiz._id}
                            to={`/quiz/${quiz._id}`}
                            state={{ quiz }}
                            className="block bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-sm hover:border-indigo-300 transition-colors"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-gray-800 capitalize">{quiz.topic}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {quiz.questions.length} questions
                                        {new Date(quiz.createdAt).toLocaleDateString() && (
                                            <> · {new Date(quiz.createdAt).toLocaleDateString()}</>
                                        )}
                                    </p>
                                </div>
                                {quiz.score !== null && (
                                    <span className="text-sm font-medium text-indigo-600">
                                        {quiz.score}/{quiz.questions.length}
                                    </span>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default History;
