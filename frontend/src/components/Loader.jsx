const Loader = ({ label = "Loading..." }) => (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm">{label}</p>
    </div>
);

export default Loader;