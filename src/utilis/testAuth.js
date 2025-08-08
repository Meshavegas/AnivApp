// Script de test pour vérifier la logique d'authentification
export const testAuthLogic = () => {
  const testNames = [
    "Loic",
    "loic",
    "LOIC",
    "Lontchi",
    "lontchi",
    "LONTCHI",
    "Vegas",
    "vegas",
    "VEGAS",
    "Loic Vegas",
    "Lontchi Vegas",
    "John",
    "Marie",
    "Test"
  ];

  console.log("=== Test de la logique d'authentification ===");
  
  testNames.forEach(name => {
    const normalizedName = name.toLowerCase().trim();
    const isAuthenticated = 
      normalizedName.includes("loic") || 
      normalizedName.includes("lontchi") || 
      normalizedName.includes("vegas") ||
      normalizedName === "loic" ||
      normalizedName === "lontchi" ||
      normalizedName === "vegas";
    
    console.log(`${name} -> ${isAuthenticated ? "✅ Authentifié" : "❌ Non authentifié"}`);
  });
  
  console.log("=== Fin du test ===");
}; 