export interface User {
  id: number;
  username: string;
  role: string;
  created_at?: string;
}

export interface IntelligenceReport {
  id: number;
  title: string;
  category: string;
  threat_level: string;
  description: string;
  source: string;
  location_lat: number;
  location_lng: number;
  region: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Asset {
  id?: number;
  asset_id: string;
  asset_type: string;
  name: string;
  lat: number;
  lng: number;
  status: string;
  speed?: number;
  heading?: number;
  last_update?: string;
}

export interface Alert {
  id: number;
  alert_type: string;
  severity: string;
  message: string;
  acknowledged: boolean;
  acknowledged_by?: number;
  created_at: string;
}

export interface AISData {
  mmsi: string;
  name: string;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  destination?: string;
}

export interface RadarContact {
  track_id: string;
  type: string;
  lat: number;
  lng: number;
  altitude?: number;
  speed: number;
  heading: number;
}

export interface ThreatData {
  threat_id: string;
  category: string;
  severity: string;
  description: string;
  location: { lat: number; lng: number } | null;
  source: string;
  timestamp: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}