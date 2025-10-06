import PropTypes from "prop-types";

export default function KategoriCard({ kategori, levels = [], onPilih }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <h3 className="font-bold text-lg mb-3 capitalize text-gray-800">{kategori}</h3>
      <div className="grid grid-cols-3 gap-2">
        {levels.length === 0 ? (
          <p className="text-gray-500 col-span-3 text-center">Level tidak tersedia.</p>
        ) : (
          levels.map((lvl, idx) => (
            <button
              key={`${kategori}-${lvl}-${idx}`}
              onClick={() => onPilih?.(kategori, lvl)}
              className="bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-colors duration-200"
            >
              Level {lvl}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

KategoriCard.propTypes = {
  kategori: PropTypes.string.isRequired,
  levels: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
  onPilih: PropTypes.func,
};
