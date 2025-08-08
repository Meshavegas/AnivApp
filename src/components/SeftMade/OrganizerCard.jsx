import React, { useState } from "react";
import { Heart, Reply, Send, Crown } from "lucide-react";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";
import { db } from "../../fb-conf";
import { UserManager } from "../../utilis/userManager";

const OrganizerCard = ({ m, replies = [] }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isLiked, setIsLiked] = useState(UserManager.hasUserLiked(m.id));
  const [loading, setLoading] = useState(false);

  // Masquer le "1084" de l'affichage
  const displayMessage = m.corp ? m.corp.replace(" 1084", "") : m.corp;

  const handleLike = async () => {
    try {
      setLoading(true);
      const messageRef = doc(db, "message", m.id);
      const newReaction = isLiked ? (m.reaction || 0) - 1 : (m.reaction || 0) + 1;
      
      await updateDoc(messageRef, {
        reaction: newReaction
      });

      if (isLiked) {
        UserManager.removeUserLike(m.id);
      } else {
        UserManager.addUserLike(m.id);
      }
      
      setIsLiked(!isLiked);
    } catch (error) {
      console.error("Erreur lors du like:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    
    try {
      setLoading(true);
      const repliesRef = collection(db, "replies");
      await addDoc(repliesRef, {
        originalMessageId: m.id,
        author: UserManager.getUserName() || "Anonyme",
        content: replyText,
        date: new Date()
      });
      
      setReplyText("");
      setShowReplyForm(false);
    } catch (error) {
      console.error("Erreur lors de la réponse:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
      {/* En-tête spécial pour l'organisateur */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white font-bold text-lg">
          <Crown className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-purple-800">{m.autheur}</span>
            <span className="px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full font-medium">
              👑 Organisateur
            </span>
          </div>
          <div className="text-xs text-gray-600">{m.ville} • {formatDate(m.date)}</div>
        </div>
      </div>

      {/* Message */}
      <div className="mb-4">
        <p className="text-gray-800 leading-relaxed">{displayMessage}</p>
      </div>

      {/* Image si présente */}
      {m.uri && (
        <div className="mb-4">
          <img 
            src={m.uri} 
            alt="Souvenir" 
            className="w-full h-48 object-cover rounded-lg shadow-md"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-purple-100">
        <div className="flex items-center gap-4">
          {/* Bouton Like */}
          <button
            onClick={handleLike}
            disabled={loading}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-200 ${
              isLiked 
                ? "bg-red-500 text-white" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
            <span className="text-sm font-medium">{m.reaction || 0}</span>
          </button>

          {/* Bouton Répondre */}
          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-all duration-200"
          >
            <Reply className="w-4 h-4" />
            <span className="text-sm font-medium">Répondre</span>
          </button>
        </div>
      </div>

      {/* Formulaire de réponse */}
      {showReplyForm && (
        <div className="mt-4 p-3 bg-white rounded-lg border border-purple-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Votre réponse..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={handleReply}
              disabled={loading || !replyText.trim()}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 transition-all duration-200"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Réponses affichées */}
      {replies.length > 0 && (
        <div className="mt-4 space-y-2">
          {replies.slice(0, 3).map((reply, index) => (
            <div key={reply.id} className="bg-white rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium">
                  {reply.author.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700">{reply.author}</span>
                <span className="text-xs text-gray-500">
                  {formatDate(reply.date)}
                </span>
              </div>
              <p className="text-sm text-gray-600">{reply.content}</p>
            </div>
          ))}
          {replies.length > 3 && (
            <div className="text-center">
              <span className="text-sm text-gray-500">
                +{replies.length - 3} autres réponses
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrganizerCard; 