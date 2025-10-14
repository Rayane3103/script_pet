import { http, HttpResponse, delay } from 'msw';

const randomId = () => Math.random().toString(36).slice(2);

export const handlers = [
  http.post('/api/videos/upload/init', async ({ request }) => {
    const body = await request.json();
    const uploadId = randomId();
    return HttpResponse.json({ uploadId, uploadUrl: `/mock/upload/${uploadId}`, chunkSize: 5 * 1024 * 1024 });
  }),
  http.put('/mock/upload/:id', async () => {
    await delay(300);
    return new HttpResponse(null, { status: 200 });
  }),
  http.post('/api/videos/upload/complete', async () => {
    await delay(300);
    return HttpResponse.json({ videoId: randomId(), publicUrl: '/mock/public/video.mp4', thumbnailUrl: '/mock/thumbnail.jpg' });
  }),
  http.post('/api/videos/validate-url', async ({ request }) => {
    const { url } = await request.json();
    if (!/^https?:\/\//.test(url)) return HttpResponse.json({ ok: false, message: 'Invalid URL' }, { status: 400 });
    await delay(300);
    return HttpResponse.json({ ok: true, contentType: 'video/mp4', contentLength: 1024 * 1024 * 5, publicUrl: url });
  }),
];


