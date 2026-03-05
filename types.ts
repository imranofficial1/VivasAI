
export interface Detection {
  label: string;
  status: 'Healthy' | 'Stress' | 'Pest' | 'Deficiency';
  confidence: number;
}

export interface Treatment {
  name: string;
  type: 'Fungicide' | 'Pesticide' | 'Nutrient' | 'Fertilizer' | 'Organic';
  dosage: string;
  method: string;
  improvement: string;
  distributors: string[];
}

export interface Shop {
  name: string;
  location: string;
  distance: string;
  contact: string;
}

export interface DecisionIntelligence {
  reason: string;
  dataInfluenced: string[];
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  preventiveMeasures: string[];
}

export interface CropAnalysisResult {
  totalCrops: string;
  healthStatus: string;
  issuesObserved: string;
  monitoringInsight: string;
  edgeAlert: string;
  detections?: Detection[];
  summary?: string;
  treatment?: Treatment;
  decisionIntelligence?: DecisionIntelligence;
  nearbyShops?: Shop[];
}

export interface HistoryItem {
  id: string;
  timestamp: Date;
  contentUrl: string;
  type: 'image' | 'video';
  analysis: CropAnalysisResult;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  MONITOR = 'monitor',
  HISTORY = 'history'
}
