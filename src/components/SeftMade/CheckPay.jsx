import React, { useState, useEffect } from "react";
import { Formik, Form, ErrorMessage } from "formik";
import * as Yup from "yup";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addDoc, collection } from "firebase/firestore";
import { db, storage } from "../../fb-conf";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { Loader2, Upload, Image, X, AlertCircle, CheckCircle, Crown } from "lucide-react";
import { UserManager } from "../../utilis/userManager";

const validationSchema = Yup.object().shape({
  prenom: Yup.string().required("Le prénom est requis"),
  ville: Yup.string().required("La ville est requise"),
  message: Yup.string().required("Le message est requis"),
});

const WishForm = ({ setOnClose }) => {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [existingUser, setExistingUser] = useState(false);
  const [userName, setUserName] = useState("");

  // Charger le nom d'utilisateur au montage
  useEffect(() => {
    const savedName = UserManager.getUserName();
    if (savedName) {
      setUserName(savedName);
      checkExistingWish(savedName);
    }
  }, []);

  const checkExistingWish = async (name) => {
    const hasWish = await UserManager.checkExistingWish(name);
    setExistingUser(hasWish);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        alert('Veuillez sélectionner une image (JPG, PNG, GIF)');
        return;
      }
      
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('L\'image doit faire moins de 5MB');
        return;
      }

      setSelectedFile(file);
      
      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadProgress(0);
  };

  const uploadFile = async (file) => {
    return new Promise((resolve, reject) => {
      const storageRef = ref(storage, `memories/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error("Erreur d'upload:", error);
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  };

  const createMsg = async (Prenom, Ville, message, resetForm) => {
    setLoading(true);
    let imageUrl = "";

    try {
      // Vérifier si l'utilisateur a déjà posté un vœu
      // const hasExistingWish = await UserManager.checkExistingWish(Prenom);
      // if (hasExistingWish && !existingUser) {
      //   alert("Vous avez déjà posté un vœu. Vous ne pouvez en poster qu'un seul.");
      //   setLoading(false);
      //   return;
      // }

      // Upload de l'image si sélectionnée
      if (selectedFile) {
        imageUrl = await uploadFile(selectedFile);
      }

      // Vérifier si c'est vous (l'organisateur)
      const normalizedName = Prenom.toLowerCase().trim();
      const isOrganizer = message.includes("1084");
      
      let finalMessage = message;
      let messageType = selectedFile ? "souvenir" : "message";
      
      if (isOrganizer) {
        // Si le message contient "1084", traiter comme organisateur
        messageType = "organizer"; // Type spécial pour l'organisateur
        console.log("Message de l'organisateur détecté - contient 1084");
      }

      const msg = collection(db, "message");
      await addDoc(msg, {
        autheur: Prenom,
        corp: finalMessage,
        ville: Ville,
        date: new Date(),
        uri: imageUrl,
        type: messageType,
        active: true,
        reaction: Math.floor(Math.random() * (5 - 1 + 1)) + 1,
        isOrganizer: isOrganizer, // Champ spécial pour identifier l'organisateur
      });

      // Sauvegarder le nom d'utilisateur
      UserManager.saveUserName(Prenom);
      setUserName(Prenom);
      setExistingUser(true);

      setOnClose(false);
      resetForm();
      removeFile();
    } catch (error) {
      console.error("Erreur lors de l'envoi:", error);
      alert("Une erreur s'est produite lors de l'envoi. Veuillez réessayer.");
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <Formik
      initialValues={{ 
        prenom: userName || "", 
        ville: "", 
        message: "" 
      }}
      validationSchema={validationSchema}
      onSubmit={(values, { setSubmitting, resetForm }) => {
        createMsg(values.prenom, values.ville, values.message, resetForm);
        setSubmitting(false);
      }}
    >
      {({ handleSubmit, isSubmitting, handleChange, handleBlur, values }) => (
        <Form
          onSubmit={handleSubmit}
          className="space-y-4 w-full max-w-md mx-auto p-3 md:p-4 border rounded-md shadow-sm mt-5"
        >
          {/* Indicateur d'utilisateur existant */}
          {existingUser && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-green-700">
                Bienvenue {userName} ! Vous pouvez répondre aux autres vœux.
              </span>
            </div>
          )}

          {/* Indicateur d'authentification */}
          {values.message && values.message.includes("1084") && !existingUser && (
            <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg">
              <Crown className="w-4 h-4 text-purple-500" />
              <span className="text-sm text-purple-700 font-medium">
                👑 Message d'organisateur détecté - Sera affiché avec design spécial
              </span>
            </div>
          )}

          <div className="flex flex-col gap-1.5 text-left">
            <Label
              htmlFor="prenom"
              className="text-sm font-medium text-gray-700"
            >
              Prénom *
            </Label>
            <Input
              type="text"
              id="prenom"
              name="prenom"
              placeholder="Votre prénom"
              onChange={handleChange}
              onBlur={handleBlur}
              className="w-full border-2 border-gray-300 rounded-md p-2 text-sm md:text-base"
              disabled={existingUser}
            />
            <ErrorMessage
              name="prenom"
              component="div"
              className="text-red-500 text-xs md:text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <Label
              htmlFor="ville"
              className="text-sm font-medium text-gray-700"
            >
              Ville *
            </Label>
            <Input
              type="text"
              id="ville"
              name="ville"
              placeholder="Votre ville"
              onChange={handleChange}
              onBlur={handleBlur}
              className="w-full border-2 border-gray-300 rounded-md p-2 text-sm md:text-base"
            />
            <ErrorMessage
              name="ville"
              component="div"
              className="text-red-500 text-xs md:text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <Label
              htmlFor="message"
              className="text-sm font-medium text-gray-700"
            >
              {existingUser ? "Réponse *" : "Message *"}
            </Label>
            <Textarea
              id="message"
              name="message"
              placeholder={existingUser ? "Votre réponse..." : "Votre message de souhait..."}
              onChange={handleChange}
              onBlur={handleBlur}
              rows={4}
              className="w-full border-2 border-gray-300 rounded-md p-2 text-sm md:text-base"
            />
            <ErrorMessage
              name="message"
              component="div"
              className="text-red-500 text-xs md:text-sm"
            />
          </div>

          {/* Section Upload de Souvenir - seulement pour les nouveaux vœux */}
          {!existingUser && (
            <div className="flex flex-col gap-1.5 text-left">
              <Label className="text-sm font-medium text-gray-700">
                📸 Ajouter un souvenir (optionnel)
              </Label>
              
              {!selectedFile ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 md:p-6 text-center hover:border-orange-400 transition-colors">
                  <input
                    type="file"
                    id="file-upload"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="w-6 h-6 md:w-8 md:h-8 text-gray-400" />
                    <span className="text-xs md:text-sm text-gray-600">
                      Cliquez pour sélectionner une image
                    </span>
                    <span className="text-xs text-gray-500">
                      JPG, PNG, GIF (max 5MB)
                    </span>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  <div className="border-2 border-gray-300 rounded-lg p-3 md:p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Image className="w-3 h-3 md:w-4 md:h-4 text-green-500" />
                        <span className="text-xs md:text-sm font-medium text-gray-700 truncate">
                          {selectedFile.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="w-3 h-3 md:w-4 md:h-4" />
                      </button>
                    </div>
                    
                    {previewUrl && (
                      <div className="relative">
                        <img
                          src={previewUrl}
                          alt="Aperçu"
                          className="w-full h-24 md:h-32 object-cover rounded-md"
                        />
                      </div>
                    )}
                    
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="mt-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-500">
                          Upload: {Math.round(uploadProgress)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              type="button"
              className="bg-gray-500 text-white shadow-sm px-4 md:px-6 py-2 hover:bg-gray-400 flex-1 text-sm md:text-base"
              onClick={() => setOnClose(false)}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-sm px-4 md:px-6 py-2 flex-1 hover:from-orange-400 hover:to-pink-400 transition-all duration-300 text-sm md:text-base"
              disabled={isSubmitting || loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin w-3 h-3 md:w-4 md:h-4" />
                  <span>Envoi...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>{existingUser ? "💬 Répondre" : "🎉 Envoyer"}</span>
                </div>
              )}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default WishForm;
