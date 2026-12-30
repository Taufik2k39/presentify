import { getCurrentUser } from '@/lib/auth';

const aiBackendUrl = process.env.AI_BACKEND_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
  }

  try {
    const { modelName } = await request.json();
    if (typeof modelName !== 'string' || !modelName.trim()) {
      return Response.json({ message: 'Nama model wajib diisi' }, { status: 400 });
    }
    const response = await fetch(
      `${aiBackendUrl}/api/v1/models/${encodeURIComponent(modelName)}/load`,
      {
        method: 'POST',
        cache: 'no-store',
        headers: process.env.AI_API_KEY
          ? { 'X-API-Key': process.env.AI_API_KEY }
          : undefined,
      },
    );
    const body = await response.json().catch(() => ({ detail: 'Respons AI tidak valid' }));
    return Response.json(body, { status: response.status });
  } catch (error) {
    console.error('AI model load request failed', error);
    return Response.json(
      { message: 'Backend AI tidak dapat dijangkau pada port 8000' },
      { status: 503 },
    );
  }
}
