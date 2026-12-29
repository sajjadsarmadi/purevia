const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type DemoItem = {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

async function request<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, { ...init, cache: "no-store" });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message ?? "ارتباط با سرویس برقرار نشد.");
  }
  return response.json() as Promise<T>;
}

export function getDemo() {
  return request<{ data: DemoItem }>(`${apiBaseUrl}/api/v1/demo`);
}

export function updateDemo(id: number, name: string) {
  return request<{ data: DemoItem }>(`${apiBaseUrl}/api/v1/demo/${id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name })
  });
}
