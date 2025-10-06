// components/ProgressBar.jsx
export default function ProgressBar({ progress, current, total }) {
    return (
      <div className="flex items-center justify-between mb-4">
        <div className="text-blue-700 font-bold text-lg">
          {current}/{total}
        </div>
        <div className="flex-1 mx-2 bg-gray-300 rounded-full h-4 overflow-hidden">
          <div
            className="bg-green-500 h-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    );
  }
  