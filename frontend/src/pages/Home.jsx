import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const Home = () => {
    const [topic, setTopic] = useState("");
    const [numQuestions, setNumQuestions] = useState(5);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!topic.trim()) {
            setError("Please enter a topic first.");
            return;
        }

        setLoading(true);
        try {
            const res = await api.post("/quiz", {
                topic: topic.trim(),
                numQuestions: Number(numQuestions)
            });

            const quiz = res.data.data;
            // pass the quiz straight to the quiz page so we don't need a GET-by-id route
            navigate(`/quiz/${quiz._id}`, { state: { quiz } });
        } catch (err) {
            console.log(err);
            setError(
                err.response?.data?.message || "Something went wrong while generating the quiz."
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <Loader label="Generating your quiz..." />;
    }

    return (
        <div className="max-w-md mx-auto mt-12 px-4">
            <h1 className="text-2xl font-semibold text-gray-800 mb-1">Create a quiz</h1>
            <p className="text-sm text-gray-500 mb-6">
                Enter any topic and get an instant multiple choice quiz.
            </p>

            <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                    <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. JavaScript closures"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Number of questions
                    </label>
                    <input
                        type="number"
                        min={1}
                        max={15}
                        value={numQuestions}
                        onChange={(e) => setNumQuestions(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                {error && (
                    <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    Generate Quiz
                </button>
            </form>
        </div>
    );
};

export default Home;
