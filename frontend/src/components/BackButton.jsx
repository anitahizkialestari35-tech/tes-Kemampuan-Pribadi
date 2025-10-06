export default function BackButton({ onClick, label = "Kembali" }) {
    return (
      <button
        onClick={onClick}
        className="fixed top-4 left-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg shadow"
      >
        ⬅ {label}
      </button>
    );
  }
  