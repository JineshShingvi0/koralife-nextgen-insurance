const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY?.trim() ?? "";
}

export function isGeminiConfigured(): boolean {
  const key = getGeminiApiKey();
  return key.length > 12 && !key.includes("your-gemini-api-key");
}

/**
 * Wrap raw 24kHz 16-bit mono PCM bytes with a standard 44-byte RIFF WAV header
 * so HTML5 <audio> plays Gemini TTS responses reliably across all browsers.
 */
function pcmToWavBuffer(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

export async function generateGeminiText(params: {
  prompt: string;
  systemInstruction?: string;
}): Promise<string | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];

  for (const model of models) {
    try {
      const res = await fetch(
        `${GEMINI_API_BASE}/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(params.systemInstruction
              ? {
                  systemInstruction: {
                    parts: [{ text: params.systemInstruction }],
                  },
                }
              : {}),
            contents: [{ parts: [{ text: params.prompt }] }],
            generationConfig: {
              temperature: 0.6,
              maxOutputTokens: 700,
            },
          }),
        }
      );

      if (!res.ok) continue;
      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim();
      if (text) return text;
    } catch {
      // Try next free-tier Gemini model
    }
  }

  return null;
}

export async function generateGeminiAudio(params: {
  text: string;
  languageLabel: string;
}): Promise<{ audioBase64: string; mimeType: string; model: string } | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const ttsModels = ["gemini-2.5-flash-preview-tts", "gemini-3.8-flash-tts"];

  for (const model of ttsModels) {
    try {
      const res = await fetch(
        `${GEMINI_API_BASE}/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Read the following financial protection explanation clearly, warmly, and naturally in ${params.languageLabel}, pronouncing all numbers as full spoken words:\n\n${params.text}`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: "Aoede",
                  },
                },
              },
            },
          }),
        }
      );

      if (!res.ok) continue;
      const data = (await res.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              inlineData?: { mimeType?: string; data?: string };
            }>;
          };
        }>;
      };

      const inlineData = data.candidates?.[0]?.content?.parts?.find(
        (p) => p.inlineData?.data
      )?.inlineData;

      if (!inlineData?.data) continue;

      const rawMime = (inlineData.mimeType || "").toLowerCase();
      if (rawMime.includes("l16") || rawMime.includes("pcm")) {
        const rateMatch = rawMime.match(/rate=(\d+)/);
        const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
        const wavBuf = pcmToWavBuffer(
          Buffer.from(inlineData.data, "base64"),
          sampleRate
        );
        return {
          audioBase64: wavBuf.toString("base64"),
          mimeType: "audio/wav",
          model,
        };
      }

      return {
        audioBase64: inlineData.data,
        mimeType: inlineData.mimeType || "audio/wav",
        model,
      };
    } catch {
      // Try next TTS model
    }
  }

  return null;
}
