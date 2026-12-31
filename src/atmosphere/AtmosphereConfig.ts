export type AtmospherePreset = {
  name: string;
  background: string;
  weather: "rain" | "mist" | "crystal" | "storm" | "sparks" | "cosmic";
  density: number;
  accent: string;
};

export const AtmosphereConfig: AtmospherePreset[] = [
  { name: "The Last City", background: `${import.meta.env.BASE_URL}assets/atmospheres/01_last_city_neon_rain.jpg`, weather: "rain", density: 90, accent: "#42dcff" },
  { name: "The Eternal Kingdom", background: `${import.meta.env.BASE_URL}assets/atmospheres/02_eternal_kingdom_mist.jpg`, weather: "mist", density: 72, accent: "#d77cff" },
  { name: "The Hollow", background: `${import.meta.env.BASE_URL}assets/atmospheres/03_the_hollow_crystal.jpg`, weather: "crystal", density: 82, accent: "#42f4d0" },
  { name: "The Fracture", background: `${import.meta.env.BASE_URL}assets/atmospheres/04_the_fracture_storm.jpg`, weather: "storm", density: 68, accent: "#c64cff" },
  { name: "The Experiment", background: `${import.meta.env.BASE_URL}assets/atmospheres/05_the_experiment_industrial.jpg`, weather: "sparks", density: 76, accent: "#63aaff" },
  { name: "The Origin", background: `${import.meta.env.BASE_URL}assets/atmospheres/06_the_origin_cosmic.jpg`, weather: "cosmic", density: 110, accent: "#e7b5ff" }
];
