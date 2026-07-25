import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
    const location = useLocation();

    const linkClass = (path) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            location.pathname === path
                ? "bg-indigo-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
        }`;

    return (
        <nav className="border-b border-gray-200 bg-white">
            <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
                <Link to="/" className="text-lg font-semibold text-gray-800">
                    Quiz<span className="text-indigo-600">Gen</span>
                </Link>
                <div className="flex gap-2">
                    <Link to="/" className={linkClass("/")}>New Quiz</Link>
                    <Link to="/history" className={linkClass("/history")}>History</Link>
                </div>
            </div>
        </nav>
    );
};
export default Navbar;