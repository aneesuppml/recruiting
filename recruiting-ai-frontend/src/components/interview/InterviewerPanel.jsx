export default function InterviewerPanel({ notes, onNotesChange, ratings, onRatingsChange }) {
  const ratingCategories = [
    { key: 'problemSolving', label: 'Problem Solving' },
    { key: 'coding', label: 'Coding Skills' },
    { key: 'communication', label: 'Communication' },
    { key: 'overall', label: 'Overall Rating' }
  ];

  const handleRatingChange = (category, value) => {
    onRatingsChange({ ...ratings, [category]: value });
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      <div className="p-5 border-b border-gray-100 bg-gray-50/50">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-3">Interviewer Notes</h3>
        <textarea
          value={notes || ''}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Type your observations here..."
          className="w-full h-48 p-4 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none text-gray-700 text-sm shadow-sm placeholder:text-gray-400"
        />
      </div>

      <div className="p-5 overflow-y-auto">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">Candidate Rating</h3>
        <div className="space-y-3">
          {ratingCategories.map(cat => (
            <div key={cat.key} className="flex justify-between items-center p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
              <span className="text-gray-700 font-medium text-sm">{cat.label}</span>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map(star => (
                   <button 
                     key={star}
                     onClick={() => handleRatingChange(cat.key, star)}
                     className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs transition-all duration-200 shadow-sm ${
                       (ratings?.[cat.key] || 0) >= star 
                        ? 'bg-blue-600 text-white border border-blue-700 scale-110' 
                        : 'bg-white text-gray-400 border border-gray-200 hover:border-blue-300 hover:text-blue-500'
                     }`}
                   >
                     {star}
                   </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
