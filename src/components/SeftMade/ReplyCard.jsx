import React from "react";
import { MapPin, Calendar, Heart } from "lucide-react";

const ReplyCard = ({ reply }) => {
  const formatDate = (date) => {
    if (!date) return "";
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bg-gray-50 rounded-lg p-3 ml-4 md:ml-8 border-l-2 border-orange-300">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
            {reply.author?.charAt(0)?.toUpperCase() || "?"}
          </div>
          <div>
            <h4 className="font-medium text-gray-800 text-sm">{reply.author}</h4>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Calendar className="w-2 h-2" />
              <span>{formatDate(reply.date)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Heart className="w-2 h-2" />
          <span>{reply.reaction || 0}</span>
        </div>
      </div>
      
      <p className="text-gray-700 text-sm leading-relaxed">{reply.content}</p>
    </div>
  );
};

export default ReplyCard; 