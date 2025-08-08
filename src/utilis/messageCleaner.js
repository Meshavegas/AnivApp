// Utilitaire pour nettoyer les messages et noms d'utilisateurs
export const cleanMessage = (message) => {
  if (!message) return "";
  
  let cleaned = message.replace(" 1084", "");
  
  // Nettoyer le code mal formaté
  cleaned = cleaned
    .replace(/Import\s+"expo\.hbd"/g, "")
    .replace(/export\s+default\s+function\s+getHbd\(\)/g, "")
    .replace(/return\s*\{/g, "")
    .replace(/<View>/g, "")
    .replace(/<Pressable>/g, "")
    .replace(/<\/Pressable>/g, "")
    .replace(/<\/View>/g, "")
    .replace(/<Hbd\s+text="([^"]*)"\s+icon="([^"]*)"\s*\/>/g, "$1")
    .replace(/User\.getName\("([^"]*)"\)/g, "$1")
    .replace(/\s*\{\s*\}/g, "")
    .trim();
  
  return cleaned || "Message vide";
};

export const cleanUserName = (name) => {
  if (!name) return "Anonyme";
  
  let cleaned = name
    .replace(/User\.getName\("([^"]*)"\)/g, "$1")
    .replace(/^[-_]+/, "") // Enlever les tirets/underscores au début
    .trim();
  
  return cleaned || "Anonyme";
}; 