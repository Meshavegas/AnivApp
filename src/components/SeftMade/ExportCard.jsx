import React, { useRef, useState } from "react";
import { Download, Share2, X } from "lucide-react";
import html2canvas from "html2canvas";
import { cleanMessage, cleanUserName } from "../../utilis/messageCleaner";

const ExportCard = ({ m, onClose }) => {
  const cardRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedImage, setExportedImage] = useState(null);
  const [downloadStatus, setDownloadStatus] = useState("");

  const displayMessage = cleanMessage(m.corp);
  const displayName = cleanUserName(m.autheur);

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

  const exportAsImage = async () => {
    if (!cardRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#ffffff",
        scale: 2, // Haute qualité
        useCORS: true,
        allowTaint: true,
        width: 600,
        height: 400
      });
      
      const image = canvas.toDataURL("image/png");
      setExportedImage(image);
    } catch (error) {
      console.error("Erreur lors de l'export:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const downloadImage = () => {
    if (!exportedImage) return;
    
    setDownloadStatus("Téléchargement en cours...");
    
    try {
      // Créer un lien de téléchargement
      const link = document.createElement("a");
      link.download = `voeu-${displayName}-${Date.now()}.png`;
      link.href = exportedImage;
      
      // Ajouter le lien au DOM, cliquer dessus, puis le supprimer
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setDownloadStatus("Téléchargement réussi !");
      console.log("Téléchargement initié:", link.download);
      
      // Réinitialiser le statut après 3 secondes
      setTimeout(() => setDownloadStatus(""), 3000);
    } catch (error) {
      console.error("Erreur lors du téléchargement:", error);
      setDownloadStatus("Erreur lors du téléchargement");
      setTimeout(() => setDownloadStatus(""), 3000);
    }
  };

  const shareImage = async () => {
    if (!exportedImage) return;
    
    try {
      // Convertir base64 en blob
      const response = await fetch(exportedImage);
      const blob = await response.blob();
      
      if (navigator.share && navigator.canShare) {
        const file = new File([blob], `voeu-${displayName}.png`, { type: "image/png" });
        
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Vœu de ${displayName}`,
            text: displayMessage,
            files: [file]
          });
        } else {
          // Fallback si le partage de fichiers n'est pas supporté
          await navigator.share({
            title: `Vœu de ${displayName}`,
            text: `${displayMessage}\n\nPartagé depuis l'application d'anniversaire Vegas!`
          });
        }
      } else {
        // Fallback pour les navigateurs qui ne supportent pas l'API Share
        downloadImage();
      }
    } catch (error) {
      console.error("Erreur lors du partage:", error);
      // Fallback vers le téléchargement
      downloadImage();
    }
  };

  const copyToClipboard = async () => {
    if (!exportedImage) return;
    
    try {
      // Convertir base64 en blob
      const response = await fetch(exportedImage);
      const blob = await response.blob();
      
      // Copier dans le presse-papiers
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': blob
        })
      ]);
      
      alert("Image copiée dans le presse-papiers !");
    } catch (error) {
      console.error("Erreur lors de la copie:", error);
      alert("Impossible de copier l'image. Utilisez le téléchargement.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">
            📸 Exporter le vœu de {displayName}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview */}
        {/* <div className="p-6">
          <div 
            ref={cardRef}
            className="bg-gradient-to-br from-orange-50 to-pink-50 border-2 border-orange-200 rounded-xl p-6 shadow-lg max-w-md mx-auto"
          >
           
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 text-lg">{displayName}</h3>
                <div className="text-sm text-gray-600">{m.ville} • {formatDate(m.date)}</div>
              </div>
            </div>

            {/* Message 
            <div className="mb-4">
              <p className="text-gray-700 text-base leading-relaxed">{displayMessage}</p>
            </div>

            {/* Image si présente 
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

            {/* Footer 
            <div className="flex items-center justify-between pt-4 border-t border-orange-100">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">❤️ {m.reaction || 0}</span>
              </div>
              <div className="text-xs text-gray-500">
                #AnniversaireVegas #Vœux
              </div>
            </div>
          </div>
        </div> */}

        {/* Actions */}
        <div className="p-6 border-t border-gray-200">
          {/* Status message */}
          {downloadStatus && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700 text-center">{downloadStatus}</p>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-3">
            {!exportedImage ? (
              <button
                onClick={exportAsImage}
                disabled={isExporting}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-lg hover:from-orange-600 hover:to-pink-600 disabled:opacity-50 transition-all duration-200 font-medium"
              >
                {isExporting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Génération...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Générer l'image
                  </>
                )}
              </button>
            ) : (
              <>
                <button
                  onClick={downloadImage}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-200 font-medium"
                >
                  <Download className="w-4 h-4" />
                  Télécharger
                </button>
                <button
                  onClick={shareImage}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-200 font-medium"
                >
                  <Share2 className="w-4 h-4" />
                  Partager
                </button>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-all duration-200 font-medium"
                >
                  <Share2 className="w-4 h-4" />
                  Copier
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportCard; 