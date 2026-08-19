import type { Journey, RiskFactor, RiskAssessment, EnvironmentContext } from '../types';

export interface AIContextInput {
  journey: {
    origin: string;
    destination: string;
    expectedArrival: string;
    currentTime: string;
    status: string;
  };
  signals: Record<string, boolean>;
  environment: EnvironmentContext;
  history: {
    previousDeviations: number;
    falseAlarms: number;
  };
  userEvents: string[];
  cctvEvidence?: string | null;
  communityContext?: string | null;
}

// Ensure you set VITE_GEMINI_API_KEY in .env
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function analyzeSafetyContext(
  journey: Journey,
  factors: RiskFactor[],
  cctvEvidence: string | null = null,
  communityContext: string | null = null
): Promise<RiskAssessment | null> {
  if (!API_KEY) {
    console.warn('AI Provider: VITE_GEMINI_API_KEY is missing. Falling back to rule-based engine.');
    return null;
  }

  const activeSignals: Record<string, boolean> = {};
  factors.forEach(f => {
    activeSignals[f.signal] = f.active;
  });

  const recentEvents = journey.events.slice(-5).map(e => e.type);

  const context: AIContextInput = {
    journey: {
      origin: journey.origin,
      destination: journey.destination,
      expectedArrival: journey.expectedArrival.toISOString(),
      currentTime: new Date().toISOString(),
      status: journey.status,
    },
    signals: activeSignals,
    environment: journey.environment,
    history: {
      previousDeviations: 0,
      falseAlarms: recentEvents.includes('SAFETY_CHECK_PASSED') ? 1 : 0,
    },
    userEvents: recentEvents,
    cctvEvidence,
    communityContext,
  };

  const prompt = `
You are the intelligence engine for a personal safety app. Analyze the following context and provide a structured risk assessment.

Context JSON:
${JSON.stringify(context, null, 2)}

Rules:
1. "riskScore" must be 0-100.
2. "riskLevel" must be one of: LOW, MEDIUM, HIGH, CRITICAL.
3. "confidence" must be 0.0 to 1.0.
4. "summary" must be a concise, user-facing explanation of the situation. Never say "confirmed attack", use phrases like "available evidence suggests" or "possible safety concern".
5. If the user recently passed a safety check (SAFETY_CHECK_PASSED), significantly lower the risk score (false alarm resolved).
6. "recommendedAction" must be an appropriate escalation step (e.g., CONTINUE_MONITORING, REQUEST_CHECK_IN, NOTIFY_TRUSTED_CONTACT, NOTIFY_NEARBY_GUARDIANS).
7. If CCTV evidence is present, weigh it carefully against other signals (AI Evidence Fusion). If it conflicts with phone signals, lower confidence rather than ignoring it.

Return ONLY valid JSON matching this schema:
{
  "riskScore": number,
  "riskLevel": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "confidence": number,
  "summary": "string",
  "factors": [
    { "factor": "string", "impact": "high" | "medium" | "low" }
  ],
  "recommendedAction": "string"
}
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API returned ${response.status}`);
    }

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!textResponse) {
      throw new Error('No valid text response from Gemini API');
    }

    const parsed = JSON.parse(textResponse);
    
    // Validate output structure
    if (typeof parsed.riskScore !== 'number' || !parsed.riskLevel) {
      throw new Error('Invalid JSON schema returned by AI');
    }

    return {
      score: parsed.riskScore,
      level: parsed.riskLevel,
      factors: parsed.factors.map((f: any) => f.factor),
      recommendedAction: parsed.recommendedAction,
      timestamp: new Date(),
      confidence: parsed.confidence,
      summary: parsed.summary,
      isAI: true,
    };
  } catch (error) {
    console.error('AI Provider Error:', error);
    // Return null to trigger fallback
    return null;
  }
}
