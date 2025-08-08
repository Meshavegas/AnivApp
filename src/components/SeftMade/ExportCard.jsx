import React, { useState } from "react";
import { Download, Share2, X } from "lucide-react";
import { cleanMessage, cleanUserName } from "../../utilis/messageCleaner";

const ExportCard = ({ m, onClose }) => {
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
        setIsExporting(true);
        try {
            // Créer un canvas pour générer l'image
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            // Définir la taille de l'image
            canvas.width = 600;
            canvas.height = 400;

            // Fond gradient
            const gradient = ctx.createLinearGradient(0, 0, 600, 400);
            gradient.addColorStop(0, '#fef3c7'); // orange-50
            gradient.addColorStop(1, '#fce7f3'); // pink-50
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 600, 400);

            // Bordure
            ctx.strokeStyle = '#fed7aa'; // orange-200
            ctx.lineWidth = 4;
            ctx.strokeRect(2, 2, 596, 396);

            // Configuration du texte
            ctx.font = 'bold 24px Arial';
            ctx.fillStyle = '#1f2937'; // gray-800

            // Nom d'utilisateur
            ctx.fillText(displayName, 30, 60);

            // Date et ville
            ctx.font = '16px Arial';
            ctx.fillStyle = '#6b7280'; // gray-600
            ctx.fillText(`${m.ville} • ${formatDate(m.date)}`, 30, 85);

            // Message
            ctx.font = '18px Arial';
            ctx.fillStyle = '#374151'; // gray-700

            // Découper le message en lignes
            const words = displayMessage.split(' ');
            let line = '';
            let y = 120;
            const maxWidth = 540;

            for (let i = 0; i < words.length; i++) {
                const testLine = line + words[i] + ' ';
                const metrics = ctx.measureText(testLine);

                if (metrics.width > maxWidth && i > 0) {
                    ctx.fillText(line, 30, y);
                    line = words[i] + ' ';
                    y += 25;
                } else {
                    line = testLine;
                }
            }
            ctx.fillText(line, 30, y);

            // Hashtags en bas
            ctx.font = '14px Arial';
            ctx.fillStyle = '#9ca3af'; // gray-500
            ctx.fillText('#AnniversaireVegas #Vœux', 30, 350);

            // Nombre de likes
            ctx.font = '16px Arial';
            ctx.fillStyle = '#6b7280';
            ctx.fillText(`❤️ ${m.reaction || 0}`, 30, 380);

            // Convertir en base64
            const image = canvas.toDataURL('image/png');
            setExportedImage(image);

            console.log("Image générée avec succès");
        } catch (error) {
            console.error("Erreur lors de la génération:", error);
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-100 p-4">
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

                {/* Preview 
        <div className="p-6">
          {exportedImage ? (
            <div className="max-w-md mx-auto">
              <img 
                src={exportedImage} 
                alt="Aperçu de l'image" 
                className="w-full rounded-lg shadow-lg border border-gray-200"
              />
              <p className="text-center text-sm text-gray-600 mt-2">
                Aperçu de l'image à télécharger
              </p>
            </div>
          ) : (
            <div className="max-w-md mx-auto p-6 bg-gradient-to-br from-orange-50 to-pink-50 border-2 border-orange-200 rounded-xl">
              <div className="text-center text-gray-600">
                <p className="text-lg font-semibold mb-2">Aperçu</p>
                <p className="text-sm">Cliquez sur "Générer l'image" pour voir l'aperçu</p>
              </div>
            </div>
          )}
        </div>
*/}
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