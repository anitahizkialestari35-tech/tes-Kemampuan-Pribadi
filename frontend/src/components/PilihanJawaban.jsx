export default function PilihanJawaban({ pilihan, jawabanUser, handlePilih }) {
    return (
      <div className="mt-6">
        <p className="font-bold mb-3 text-lg">Pilih Jawaban:</p>
        <div className="flex flex-col gap-3">
          {pilihan.map((pil, i) => (
            <button
              key={i}
              className={`text-left p-4 rounded border transition-colors duration-200 ${
                jawabanUser === pil
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
              onClick={() => handlePilih(pil)}
              disabled={jawabanUser !== null}
            >
              <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span>
              {pil}
            </button>
          ))}
        </div>
      </div>
    );
  }
  