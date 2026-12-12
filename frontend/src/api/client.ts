// Тонкий клиент над /api/v1/*. Cookie-сессия идёт сама (fetch same-origin
// по умолчанию её шлёт); для запуска внутри Telegram добавляем
// X-Telegram-Init-Data, если он есть (app/routers/api_v1/deps.py читает
// оба способа, HMAC проверяется на сервере — клиенту не доверяем).

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function initData(): string | undefined {
  const tg = (window as any).Telegram?.WebApp;
  return tg?.initData || undefined;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  const data = initData();
  if (data) headers.set("X-Telegram-Init-Data", data);
  if (init?.body) headers.set("Content-Type", "application/json");

  const res = await fetch(`/api/v1${path}`, { ...init, headers });
  if (res.status === 401) throw new ApiError(401, "unauthorized");
  if (!res.ok) throw new ApiError(res.status, await res.text());
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
};
