import React, { useState, useEffect, useRef } from "react";
// import { useForm, Controller } from "react-hook-form";
import { db, storage } from "./fb-conf";
import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  deleteDoc,
  doc,
} from "firebase/firestore";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

import { Send2, Gift, Heart, Star, Calendar, Profile, MessageCircle, Camera } from "iconsax-react";

import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import Loading from "./components/SeftMade/loader/Loading";
import TopSouhait from "./components/SeftMade/TopSouhait";
import MemoryCard from "./components/SeftMade/MemoryCard";
import OrganizerCard from "./components/SeftMade/OrganizerCard";
import ReplyCard from "./components/SeftMade/ReplyCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Formik } from "formik";

// import { Swiper, SwiperSlide } from "swiper/react";
// import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { groupBy } from "./utilis/groupBy";
import axios from "axios";
import GiftCard from "./components/SeftMade/GiftCard";
import SendMoney from "./components/SeftMade/SendMoney";
import WishForm from "./components/SeftMade/CheckPay";
import { testAuthLogic } from "./utilis/testAuth";

const App = () => {
  const [file, setFile] = useState("");
  const [datas, setData] = useState({});
  const [per, setPerc] = useState(null);
  const [msg, setMsg] = useState([]);
  const [msgAll, setMsgAll] = useState([]);
  const [topMsg, setTopMsg] = useState([]);
  const [memories, setMemories] = useState([]);
  const [replies, setReplies] = useState({});
  const [motnt, setMotnt] = useState(0);
  const [numero, setNumero] = useState();
  const [form, setform] = useState(false);
  const [formData, setformData] = useState({});
  const [msge, setMsge] = useState("");
  const [displayForm, setDisplayForm] = useState(false);
  const [displayFormGif, setDisplayFormGif] = useState(false);
  const [displaySucess, setDisplaySucess] = useState(false);
  const [loading, setLoading] = useState(false);

  const [screenSize, setScreenSize] = useState(window.screen.width);

  // state pour validations
  const [showValidation, setShowValidation] = useState(false);

  const [valid, setValid] = useState(false);
  const [errorPayement, setErrorPayement] = useState("");
  const [successPayement, setSuccessPayement] = useState("");
  // const [timerValue, setTimerValue] = useState();
  const [payCounter, setPayCounter] = useState(300);

  const toast = useRef(null);

  const msgCollectionRef = query(
    collection(db, "message"),
    where("active", "==", true),
    orderBy("date", "desc")
  );
  const q = query(
    collection(db, "message"),
    where("reaction", ">=", 5),
    limit(5)
  );

  const deleteq = query(
    collection(db, "message"),
    where("corp", "==", "Merci pour tes 500 FCFA")
  );

  useEffect(() => {
    const handleResize = () => {
      setScreenSize(window.screen.width);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [screenSize]);

  // Test de la logique d'authentification au montage
  useEffect(() => {
    testAuthLogic();
  }, []);

  useEffect(() => {
    const getMsg = async () => {
      onSnapshot(msgCollectionRef, (snapShot) => {
        let list = [];
        snapShot.docs.forEach((doc) => {
          list.push({ ...doc.data(), id: doc.id });
        });
        // console.log(groupBy(list));
        setMsg(groupBy(list));
        setMsgAll(list);
        
        // Filtrer les souvenirs (messages avec images)
        const memoriesList = list.filter(item => item.type === "souvenir" && item.uri);
        setMemories(memoriesList);
      });
      const data2 = await getDocs(q);
      // console.log(data2);
      setTopMsg(data2.docs.map((docs) => ({ ...docs.data(), id: docs.id })));
    };
    getMsg();
  }, [displayForm]);

  // Fetch replies for all messages
  useEffect(() => {
    const fetchReplies = async () => {
      try {
        const repliesQuery = query(collection(db, "replies"), orderBy("date", "desc"));
        onSnapshot(repliesQuery, (snapshot) => {
          const repliesData = {};
          snapshot.docs.forEach((doc) => {
            const reply = { ...doc.data(), id: doc.id };
            const messageId = reply.originalMessageId;
            if (!repliesData[messageId]) {
              repliesData[messageId] = [];
            }
            repliesData[messageId].push(reply);
          });
          setReplies(repliesData);
        });
      } catch (error) {
        console.error("Erreur lors du chargement des réponses:", error);
      }
    };

    fetchReplies();
  }, []);

  const onSubmit = (data) => {
    if (msge.length <= 10) {
      console.log("message vide");
    } else {
      setLoading(true);
      setformData(data);
      createMsg(data.Prenom, data.Ville, msge, datas).then((e) => {
        setLoading(false);
        // showSuccess();
        // setMsge("");
        // reset();
      });
    }
  };

  const createMsg = async (Prenom, Ville, message, datas) => {
    const msg = collection(db, "message");
    await addDoc(msg, {
      autheur: Prenom,
      corp: message,
      ville: Ville,
      date: new Date(),
      uri: datas,
      active: true,
      reaction: Math.floor(Math.random() * (5 - 1 + 1)) + 1,
    });
    setDisplayForm(false);
  };

  const [openSendMoney, setOpenSendMoney] = useState(false);
  const [openWich, setOpenWich] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-yellow-50">
      {/* Header avec animation */}
      <div className="bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600 text-white py-6 md:py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex flex-col md:flex-row items-center justify-center mb-4 gap-2 md:gap-4">
            <Heart size="32" className="md:hidden animate-pulse text-pink-200" />
            <Heart size="48" className="hidden md:block animate-pulse text-pink-200" />
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold bg-gradient-to-r from-white to-pink-100 bg-clip-text text-transparent text-center">
              🎉 HBD Vegas 🎉
            </h1>
            <Heart size="32" className="md:hidden animate-pulse text-pink-200" />
            <Heart size="48" className="hidden md:block animate-pulse text-pink-200" />
          </div>
          <p className="text-lg md:text-xl lg:text-2xl opacity-90 px-2">
            Célébrons ensemble l'anniversaire de Lontchi !
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center mt-4 gap-2 sm:gap-4 px-4">
            <div className="flex items-center bg-white/20 rounded-full px-3 py-2 text-sm md:text-base">
              <Profile size="16" className="md:w-5 md:h-5" />
              <span className="ml-2">{msgAll.length} participants</span>
            </div>
            <div className="flex items-center bg-white/20 rounded-full px-3 py-2 text-sm md:text-base">
              <MessageCircle size="16" className="md:w-5 md:h-5" />
              <span className="ml-2">{msgAll.length} messages</span>
            </div>
            <div className="flex items-center bg-white/20 rounded-full px-3 py-2 text-sm md:text-base">
              <Camera size="16" className="md:w-5 md:h-5" />
              <span className="ml-2">{memories.length} souvenirs</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        {/* Section Top Souhaits avec design amélioré */}
        <div className="mb-8 md:mb-12">
          <div className="flex items-center justify-center mb-6 md:mb-8">
            <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-4 md:px-8 py-3 md:py-4 rounded-full shadow-lg transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center space-x-2 md:space-x-3">
                <Star size="24" className="md:w-8 md:h-8 animate-spin" />
                <h2 className="text-xl md:text-3xl lg:text-4xl font-bold">Top Souhaits</h2>
                <Star size="24" className="md:w-8 md:h-8 animate-spin" />
              </div>
            </div>
          </div>
          
          {!!topMsg?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {topMsg.map((coffee, index) => {
                return coffee.type === "cadeau" || coffee.type === "souvenir" ? null : (
                  <div key={index + coffee?.id} className="transform hover:scale-105 transition-all duration-300">
                    <TopSouhait m={coffee} />
                    {/* Afficher les réponses */}
                    {replies[coffee.id] && replies[coffee.id].length > 0 && (
                      <div className="mt-2 space-y-2">
                        {replies[coffee.id].slice(0, 2).map((reply, replyIndex) => (
                          <ReplyCard key={replyIndex} reply={reply} />
                        ))}
                        {replies[coffee.id].length > 2 && (
                          <div className="text-center">
                            <span className="text-xs text-gray-500">
                              +{replies[coffee.id].length - 2} autres réponses
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex justify-center items-center w-full py-8 md:py-12">
              <Loading />
            </div>
          )}
        </div>

        {/* Section Top Cadeaux avec design amélioré */}
        <div className="mb-8 md:mb-12">
          <div className="flex items-center justify-center mb-6 md:mb-8">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 md:px-8 py-3 md:py-4 rounded-full shadow-lg transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center space-x-2 md:space-x-3">
                <Gift size="24" className="md:w-8 md:h-8 animate-bounce" />
                <h2 className="text-xl md:text-3xl lg:text-4xl font-bold">Top Cadeaux</h2>
                <Gift size="24" className="md:w-8 md:h-8 animate-bounce" />
              </div>
            </div>
          </div>
          
          {!!topMsg?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {topMsg.map((coffee, index) => {
                return coffee.type === "cadeau" ? (
                  <div key={index + coffee?.id} className="transform hover:scale-105 transition-all duration-300">
                    <GiftCard m={coffee} />
                  </div>
                ) : null;
              })}
            </div>
          ) : (
            <Loading />
          )}
        </div>

        {/* Section Souvenirs avec design amélioré */}
        {memories.length > 0 && (
          <div className="mb-8 md:mb-12">
            <div className="flex items-center justify-center mb-6 md:mb-8">
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 md:px-8 py-3 md:py-4 rounded-full shadow-lg transform hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-2 md:space-x-3">
                  <Camera size="24" className="md:w-8 md:h-8 animate-pulse" />
                  <h2 className="text-xl md:text-3xl lg:text-4xl font-bold">📸 Souvenirs</h2>
                  <Camera size="24" className="md:w-8 md:h-8 animate-pulse" />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {memories.map((memory, index) => (
                <div key={index + memory?.id} className="transform hover:scale-105 transition-all duration-300">
                  <MemoryCard m={memory} replies={replies[memory.id] || []} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section Messages par année avec design amélioré */}
        <div>
          {msg ? (
            msg.map((yearGroup) => (
              <div key={yearGroup.key} className="space-y-4">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  Messages de {yearGroup.key}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {yearGroup.items.map((m) => {
                    // Déterminer quel composant utiliser
                    if (m.type === "organizer" || m.isOrganizer) {
                      return (
                        <OrganizerCard 
                          key={m.id} 
                          m={m} 
                          replies={replies[m.id] || []}
                        />
                      );
                    } else if (m.type === "souvenir" && m.uri) {
                      return (
                        <MemoryCard 
                          key={m.id} 
                          m={m} 
                          replies={replies[m.id] || []}
                        />
                      );
                    } else {
                      return (
                        <TopSouhait 
                          key={m.id} 
                          m={m} 
                          replies={replies[m.id] || []}
                        />
                      );
                    }
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="flex justify-center py-8 md:py-12">
              <Loading />
            </div>
          )}
        </div>
      </div>

      {/* Bouton flottant amélioré */}
      <Dialog className="bg-purple-100" onChange={setOpenWich} open={openWich}>
        <DialogTrigger>
          <button
            style={{
              position: "fixed",
              bottom: "20px",
              right: "20px",
              width: "60px",
              height: "60px",
              borderRadius: "30px",
            }}
            className="md:w-[70px] md:h-[70px] md:bottom-[40px] md:right-[40px] md:rounded-[35px] bg-gradient-to-r from-orange-500 to-pink-500 border-none flex justify-center items-center shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 animate-pulse"
            onClick={() => setOpenWich(true)}
          >
            <Send2 size="28" className="md:w-9 md:h-9" color="#ffffff" />
          </button>
        </DialogTrigger>
        <DialogContent className="bg-white rounded-2xl max-w-[95vw] md:max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="text-xl md:text-2xl font-bold text-center text-orange-600">
              🎉 Envoyer un souhait 🎉
            </DialogTitle>
            <DialogDescription className="flex flex-col w-full">
              <WishForm setOnClose={setOpenWich} />
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Reste du code commenté... */}
      <div className="flex justify-content-center">
        {/* Code commenté existant... */}
      </div>
    </div>
  );
};

export default App;
