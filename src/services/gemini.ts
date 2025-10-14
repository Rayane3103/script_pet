export interface GeminiOptions {
  model?: string;
  apiKey?: string;
}

export async function generateScriptFromVideo(params: {
  videoUrl: string;
  fileName: string;
  options?: GeminiOptions;
}): Promise<string> {
  const apiKey = params.options?.apiKey || process.env.REACT_APP_GEMINI_API_KEY;
  if (!apiKey) throw new Error('Missing REACT_APP_GEMINI_API_KEY');

  const model = params.options?.model || process.env.REACT_APP_GEMINI_MODEL || 'gemini-1.5-pro';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    'You are a professional scriptwriter. Generate a detailed, readable script narrating the content of the provided video.',
    'Assume the audience will only read the script. Include stage directions, speaker cues, and pacing hints where helpful.',
    'Keep it concise but complete. Output plain text only.',
    '',
    `File name: ${params.fileName}`,
    `Video URL (public): ${params.videoUrl}`,
  ].join('\n');

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  } as const;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Gemini request failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  const candidates = data?.candidates || [];
  const first = candidates[0];
  const parts = first?.content?.parts || [];
  const textParts = parts.map((p: any) => p?.text).filter(Boolean);
  const output = textParts.join('\n').trim();
  if (!output) throw new Error('Gemini returned no content');
  return output;
}


