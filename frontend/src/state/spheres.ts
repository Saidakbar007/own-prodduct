// Зеркало app/newlife/spheres.py — только id/цвет для Вселенной и навигации.
// Имена сфер приходят с сервера уже переведёнными (GET /api/v1/profile/wheel).

export interface SphereMeta {
  id: string;
  color: string;
}

export const SPHERE_META: SphereMeta[] = [
  { id: "body", color: "#ff5a5a" },
  { id: "mind", color: "#7c6bff" },
  { id: "character", color: "#ffd166" },
  { id: "social", color: "#5b8def" },
  { id: "career", color: "#3ddc97" },
  { id: "finance", color: "#29c7c7" },
  { id: "relationships", color: "#ff6fae" },
  { id: "knowledge", color: "#c6e26d" },
  { id: "values", color: "#b06bff" },
  { id: "lifestyle", color: "#6fcf6f" },
  { id: "energy", color: "#ff9f43" },
];
