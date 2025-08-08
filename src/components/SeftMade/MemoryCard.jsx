import React, { useState } from "react";
import { Heart, MessageCircle, MapPin, Calendar, Reply, Send, Share2 } from "lucide-react";
import { addDoc, collection, updateDoc, doc } from "firebase/firestore";
import { db } from "../../fb-conf";
import { UserManager } from "../../utilis/userManager";
import { cleanMessage, cleanUserName } from "../../utilis/messageCleaner";
import ExportCard from "./ExportCard";

const MemoryCard = ({ m, replies = [] }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isLiked, setIsLiked] = useState(UserManager.hasUserLiked(m.id));
  const [loading, setLoading] = useState(false);
  const [showExport, setShowExport] = useState(false);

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

  const handleLike = async () => {
    if (loading) return;
    setLoading(true);
    
    try {
      const messageRef = doc(db, "message", m.id);
      let newReaction = m.reaction || 0;
      
      if (isLiked) {
        newReaction = Math.max(0, newReaction - 1);
        UserManager.removeUserLike(m.id);
      } else {
        newReaction += 1;
        UserManager.addUserLike(m.id);
      }
      
      await updateDoc(messageRef, {
        reaction: newReaction
      });
      
      setIsLiked(!isLiked);
    } catch (error) {
      console.error("Erreur lors du like:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim() || loading) return;
    setLoading(true);
    
    try {
      const currentUser = UserManager.getUserName();
      const replyData = {
        originalMessageId: m.id,
        author: currentUser || "Utilisateur",
        content: replyText,
        date: new Date(),
        type: "reply"
      };
      
      await addDoc(collection(db, "replies"), replyData);
      
      setReplyText("");
      setShowReplyForm(false);
    } catch (error) {
      console.error("Erreur lors de la réponse:", error);
    } finally {
      setLoading(false);
    }
  };

  // Utiliser les fonctions de nettoyage
  const displayMessage = cleanMessage(m.corp);
  const displayName = cleanUserName(m.autheur);

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100 overflow-hidden">
      {/* Image Section */}
      {m.uri && (
        <div className="relative h-32 sm:h-40 md:h-48 overflow-hidden">
          <img
            src={m.uri}
            alt="Souvenir"
            className="w-full h-full object-cover "
            onError={(e) => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
          <div className="hidden absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end">
            <div className="p-4 text-white">
              <p className="text-sm opacity-90">Image non disponible</p>
            </div>
          </div>
        </div>
      )}

      {/* Content Section */}
      <div className="p-4 md:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-r from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm md:text-lg">
              {m.autheur?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 text-sm md:text-base">{displayName}</h3>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <MapPin className="w-2 h-2 md:w-3 md:h-3" />
                <span>{m.ville}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="w-2 h-2 md:w-3 md:h-3" />
            <span className="hidden sm:inline">{formatDate(m.date)}</span>
            <span className="sm:hidden">{formatDate(m.date).split(' ')[0]}</span>
          </div>
        </div>

        {/* Message */}
        <div className="mb-3 md:mb-4">
          <div className="flex-1">
            <p className="text-gray-700 text-sm md:text-base leading-relaxed mb-3">
              {displayMessage}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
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

            {/* Bouton Exporter */}
            <button
              onClick={() => setShowExport(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-all duration-200"
              title="Exporter en image"
            >
              <Share2 className="w-4 h-4" />
              <span className="text-sm font-medium">Partager</span>
            </button>
          </div>
        </div>

        {/* Formulaire de réponse */}
        {showReplyForm && (
          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Votre réponse..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleReply}
                disabled={loading || !replyText.trim()}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-all duration-200"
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

      {/* Modal d'export */}
      {showExport && (
        <ExportCard m={m} onClose={() => setShowExport(false)} />
      )}
    </div>
  );
};

export default MemoryCard; 