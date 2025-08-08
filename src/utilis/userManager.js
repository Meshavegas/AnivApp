import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../fb-conf";

// Clés pour localStorage
const USER_NAME_KEY = "hbd_vegas_user_name";
const USER_LIKES_KEY = "hbd_vegas_user_likes";
const AUTH_KEY = "1084";

export class UserManager {
  // Vérifier si un utilisateur a déjà posté un vœu
  static async checkExistingWish(userName) {
    try {
      const q = query(
        collection(db, "message"),
        where("autheur", "==", userName)
      );
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error("Erreur lors de la vérification:", error);
      return false;
    }
  }

  // Sauvegarder le nom d'utilisateur
  static saveUserName(name) {
    localStorage.setItem(USER_NAME_KEY, name);
  }

  // Récupérer le nom d'utilisateur
  static getUserName() {
    return localStorage.getItem(USER_NAME_KEY);
  }

  // Vérifier si l'utilisateur est authentifié (vous)
  static isAuthenticatedUser(message) {
    return message && message.corp && message.corp.includes(AUTH_KEY);
  }

  // Vérifier si un nom correspond à un utilisateur authentifié
  static isAuthenticatedUserName(name) {
    if (!name) return false;
    const normalizedName = name.toLowerCase().trim();
    return (
      normalizedName.includes("loic") || 
      normalizedName.includes("lontchi") || 
      normalizedName.includes("vegas") ||
      normalizedName === "loic" ||
      normalizedName === "lontchi" ||
      normalizedName === "vegas"
    );
  }

  // Extraire le nom d'authentification du message
  static extractAuthName(message) {
    if (message && message.corp) {
      const authIndex = message.corp.indexOf(AUTH_KEY);
      if (authIndex !== -1) {
        return message.corp.substring(0, authIndex).trim();
      }
    }
    return null;
  }

  // Gérer les likes par utilisateur
  static getUserLikes() {
    const likes = localStorage.getItem(USER_LIKES_KEY);
    return likes ? JSON.parse(likes) : [];
  }

  static addUserLike(messageId) {
    const likes = this.getUserLikes();
    if (!likes.includes(messageId)) {
      likes.push(messageId);
      localStorage.setItem(USER_LIKES_KEY, JSON.stringify(likes));
    }
  }

  static removeUserLike(messageId) {
    const likes = this.getUserLikes();
    const filteredLikes = likes.filter(id => id !== messageId);
    localStorage.setItem(USER_LIKES_KEY, JSON.stringify(filteredLikes));
  }

  static hasUserLiked(messageId) {
    const likes = this.getUserLikes();
    return likes.includes(messageId);
  }

  // Nettoyer les données utilisateur
  static clearUserData() {
    localStorage.removeItem(USER_NAME_KEY);
    localStorage.removeItem(USER_LIKES_KEY);
  }

  // Vérifier si l'utilisateur actuel est l'auteur d'un message
  static isCurrentUserAuthor(messageAuthor) {
    const currentUser = this.getUserName();
    return currentUser === messageAuthor;
  }

  // Vérifier si l'utilisateur actuel est authentifié
  static isCurrentUserAuthenticated() {
    const currentUser = this.getUserName();
    return this.isAuthenticatedUserName(currentUser);
  }
} 