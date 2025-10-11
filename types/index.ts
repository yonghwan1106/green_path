// Location interface
export interface Location {
  lat: number;
  lng: number;
}

// Place interface for autocomplete
export interface Place {
  name: string;
  address: string;
  location: Location;
}

// Route interface
export interface Route {
  path: {
    type: string;
    coordinates: number[][];
  };
  duration_min: number;
  distance_km: number;
  pm_reduction_pct?: number;
  green_ratio_pct?: number;
}

// Route response interface
export interface RouteResponse {
  standard: Route;
  clear_air: Route;
  green: Route;
}

// Route summary for AI
export interface RouteSummary {
  routeName: string;
  summary: string;
}
