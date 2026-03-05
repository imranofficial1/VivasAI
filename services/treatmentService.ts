import { CropAnalysisResult, Treatment, Shop, DecisionIntelligence } from "../types";
import { Language } from "../translations";

export const getTreatmentPlan = (healthStatus: string, lang: Language): Treatment => {
  const status = healthStatus.toLowerCase();
  
  if (status.includes('optimal') || status.includes('healthy')) {
    return {
      name: lang === 'ta' ? "வழக்கமான பராமரிப்பு" : "Standard Maintenance",
      type: 'Organic',
      dosage: lang === 'ta' ? "தேவைக்கேற்ப" : "As needed",
      method: lang === 'ta' ? "வழக்கமான நீர்ப்பாசனம்" : "Regular Irrigation",
      improvement: lang === 'ta' ? "தற்போதைய ஆரோக்கியத்தை பராமரிக்கிறது" : "Maintains current vigor",
      distributors: ["GreenField Agro", "EcoFarms Ltd"]
    };
  }
  
  if (status.includes('stress')) {
    return {
      name: lang === 'ta' ? "பயோ-ஸ்டிமுலண்ட் பிளஸ்" : "Bio-Stimulant Plus",
      type: 'Nutrient',
      dosage: lang === 'ta' ? "லிட்டருக்கு 2 மிலி" : "2ml per Litre",
      method: lang === 'ta' ? "இலை தெளிப்பு" : "Foliar Spray",
      improvement: lang === 'ta' ? "ஒளிச்சேர்க்கை மற்றும் வேர் வளர்ச்சியை மேம்படுத்துகிறது" : "Enhances photosynthesis and root resilience",
      distributors: ["AgriCorp India", "Local Farmers Union"]
    };
  }

  if (status.includes('pest') || status.includes('deficiency')) {
    return {
      name: lang === 'ta' ? "நியூக்ளியர்-ஷீல்ட் 500" : "Nuclear-Shield 500",
      type: 'Fungicide',
      dosage: lang === 'ta' ? "லிட்டருக்கு 5 கிராம்" : "5g per Litre",
      method: lang === 'ta' ? "மண் நனைத்தல்" : "Soil Drenching",
      improvement: lang === 'ta' ? "பூஞ்சை தொற்றுநோயை நீக்குகிறது மற்றும் நோய் எதிர்ப்பு சக்தியை மீட்டெடுக்கிறது" : "Eliminates fungal pathogens and restores immunity",
      distributors: ["Bharat Fertilizers", "Global Agri Solutions"]
    };
  }

  return {
    name: lang === 'ta' ? "பொதுவான பூஞ்சைக் கொல்லி" : "General Fungicide",
    type: 'Fungicide',
    dosage: "5g/L",
    method: "Spray",
    improvement: "Disease control",
    distributors: ["Local Store"]
  };
};

export const getNearbyShops = (): Shop[] => {
  return [
    { name: "Salem Agri Hub", location: "Main Road, Salem", distance: "2.4 km", contact: "+91 98765 43210" },
    { name: "Farmer's Choice Store", location: "Market St, Omalur", distance: "5.1 km", contact: "+91 98765 12345" },
    { name: "Green Earth Fertilizers", location: "Bypass Rd, Salem", distance: "8.7 km", contact: "+91 98765 67890" }
  ];
};

export const getDecisionIntelligence = (healthStatus: string, lang: Language): DecisionIntelligence => {
  const status = healthStatus.toLowerCase();
  const isHealthy = status.includes('optimal') || status.includes('healthy');
  
  return {
    reason: isHealthy 
      ? (lang === 'ta' ? "நிறமாலை பிரதிபலிப்பு குளோரோபில் அளவுகள் உகந்த வரம்பிற்குள் இருப்பதைக் காட்டுகிறது." : "Spectral reflectance shows chlorophyll levels are within optimal bounds.")
      : (lang === 'ta' ? "இலை நிறமி மாறுபாடு மற்றும் செல் அமைப்பு மாற்றங்கள் அழுத்தத்தைக் குறிக்கின்றன." : "Leaf pigment variance and cell structure changes indicate stress."),
    dataInfluenced: ["Spectral Density Index", "Neural Pattern Recognition", "Spatial Variance"],
    riskLevel: isHealthy ? 'Low' : 'Medium',
    preventiveMeasures: [
      lang === 'ta' ? "மண் ஈரப்பதத்தை சீராக பராமரிக்கவும்." : "Maintain consistent soil moisture.",
      lang === 'ta' ? "வழக்கமான இடைவெளியில் ஊட்டச்சத்து சோதனைகளைச் செய்யவும்." : "Perform nutrient checks at regular intervals."
    ]
  };
};

export const generateSummary = (result: CropAnalysisResult, lang: Language): string => {
  const isHealthy = result.healthStatus.toLowerCase().includes('optimal') || result.healthStatus.toLowerCase().includes('healthy');
  const isNoCrops = result.totalCrops.startsWith('0');

  if (isNoCrops) {
    return lang === 'ta' 
      ? "பயிர்கள் எதுவும் கண்டறியப்படவில்லை. கேமரா கோணத்தை சரிபார்க்கவும்."
      : "No crops detected. Please check camera alignment.";
  }

  if (isHealthy) {
    return lang === 'ta'
      ? `உங்கள் பயிர்கள் தற்போது சிறந்த ஆரோக்கியத்துடன் உள்ளன. ${result.totalCrops} கண்டறியப்பட்டுள்ளன. எந்த மருந்தும் தேவையில்லை, வழக்கமான பராமரிப்பைத் தொடரவும்.`
      : `Your crops are currently in optimal health. ${result.totalCrops} identified. No intervention needed, continue standard care.`;
  }

  return lang === 'ta'
    ? `உங்கள் பயிர்களில் சில அழுத்தங்கள் கண்டறியப்பட்டுள்ளன. ${result.totalCrops} கண்டறியப்பட்டுள்ளன. பரிந்துரைக்கப்பட்ட மருந்தைப் பயன்படுத்துவது ஆரோக்கியத்தை மீட்டெடுக்க உதவும்.`
    : `Some stress detected in your crops. ${result.totalCrops} identified. Applying the recommended treatment will help restore health.`;
};
