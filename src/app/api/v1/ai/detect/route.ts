import { getCurrentUser } from '@/lib/auth';

const aiBackendUrl = process.env.AI_BACKEND_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const headers = process.env.AI_API_KEY
      ? { 'X-API-Key': process.env.AI_API_KEY }
      : undefined;
    const response = await fetch(`${aiBackendUrl}/api/v1/scanner/detect`, {
      method: 'POST',
      headers,
      body: formData,
      cache: 'no-store',
    });
    const body = await response.json().catch(() => ({ detail: 'Respons AI tidak valid' }));
    if (response.ok && typeof body.annotated_image_url === 'string') {
      body.annotated_image_url = new URL(body.annotated_image_url, aiBackendUrl).toString();
    }
    return Response.json(body, { status: response.status });
  } catch (error) {
    console.error('AI detection request failed', error);
    return Response.json(
      { message: 'Backend AI tidak dapat dijangkau pada port 8000' },
      { status: 503 },
    );
  }
}
