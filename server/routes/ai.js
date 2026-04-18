// ============================================
// routes/ai.js — AI-Powered Resume Endpoints
// ============================================
// Endpoints:
//   POST /api/ai/generate-summary  — Professional summary
//   POST /api/ai/improve-text      — Rewrite bullet points (STAR method)
//   POST /api/ai/fix-grammar       — Grammar & tone correction
// ============================================

const express = require('express');
const router = express.Router();
const config = require('../config');

// --- Simple in-memory rate limiter ---
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60_000; // 1 minute
const RATE_LIMIT_MAX = 15;        // max requests per window

function rateLimit(req, res, next) {
  const ip = req.ip;
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { count: 0, start: now };

  if (now - entry.start > RATE_LIMIT_WINDOW) {
    entry.count = 1;
    entry.start = now;
  } else {
    entry.count++;
  }

  rateLimitMap.set(ip, entry);

  if (entry.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
  }
  next();
}

router.use(rateLimit);

// =============================================
// Helper: Call Gemini API
// =============================================
async function callGemini(systemInstruction, userPrompt, maxTokens = 300) {
  const apiKey = config.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    return null; // Signal that we should use fallback
  }

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const response = await fetch(geminiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemInstruction }]
      },
      contents: [{
        parts: [{ text: userPrompt }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: maxTokens,
        responseMimeType: 'application/json',
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Gemini API error:', errorText);
    throw new Error('Gemini API request failed');
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

  try {
    return JSON.parse(raw);
  } catch {
    // If Gemini didn't return valid JSON, return the raw text
    return { text: raw.replace(/\*\*/g, '').replace(/\*/g, '').replace(/^#+\s/gm, '').trim() };
  }
}

// =============================================
// 1. POST /generate-summary
// =============================================
router.post('/generate-summary', async (req, res) => {
  try {
    const { name, jobTitle, experience, education, skills } = req.body;

    if (!name && !jobTitle && (!skills || skills.length === 0)) {
      return res.status(400).json({ error: 'Please provide at least a name, job title, or skills.' });
    }

    const systemInstruction = `You are an expert resume writer. You write concise, impactful professional summaries.
Your output MUST be valid JSON with this exact format: {"summary": "your generated text here"}
Rules:
- Write 2-4 sentences in a professional tone
- Highlight key strengths and career focus
- Keep it under 500 characters
- Do NOT include any labels, headers, or markdown — just the summary text`;

    let userPrompt = 'Write a professional summary for:\n';
    if (name) userPrompt += `Name: ${name}\n`;
    if (jobTitle) userPrompt += `Target Role: ${jobTitle}\n`;
    if (skills?.length) userPrompt += `Skills: ${skills.join(', ')}\n`;
    if (experience?.length) {
      userPrompt += 'Experience:\n';
      experience.forEach(exp => {
        if (exp.title || exp.company) {
          userPrompt += `  - ${exp.title || 'Role'} at ${exp.company || 'Company'}`;
          if (exp.startDate) userPrompt += ` (${exp.startDate} - ${exp.endDate || 'Present'})`;
          userPrompt += '\n';
        }
      });
    }
    if (education?.length) {
      userPrompt += 'Education:\n';
      education.forEach(edu => {
        if (edu.degree || edu.school) {
          userPrompt += `  - ${edu.degree || 'Degree'} from ${edu.school || 'School'}\n`;
        }
      });
    }

    const result = await callGemini(systemInstruction, userPrompt, 200);

    if (result && result.summary) {
      return res.json({ summary: result.summary });
    }

    // Fallback
    res.json({ summary: generateFallbackSummary(name, jobTitle, skills, experience) });

  } catch (error) {
    console.error('AI summary error:', error.message);
    const { name, jobTitle, skills, experience } = req.body;
    res.json({ summary: generateFallbackSummary(name, jobTitle, skills, experience) });
  }
});

// =============================================
// 2. POST /improve-text — Rewrite bullet points
// =============================================
router.post('/improve-text', async (req, res) => {
  try {
    const { text, jobTitle, context } = req.body;

    if (!text || text.trim().length < 5) {
      return res.status(400).json({ error: 'Please provide text to improve (at least 5 characters).' });
    }

    const systemInstruction = `You are an expert resume writer who transforms weak bullet points into powerful, achievement-oriented statements.
Your output MUST be valid JSON with this format: {"improved": "your improved text here"}
Rules:
- Use the STAR method (Situation, Task, Action, Result) where applicable
- Start with strong action verbs (Led, Developed, Optimized, etc.)
- Add metrics and numbers when possible (e.g., "by 30%", "for 50+ users")
- Keep the same general meaning but make it significantly more impactful
- Keep it concise — 1-3 sentences max
- Do NOT add any labels, headers, or formatting`;

    let userPrompt = `Improve this resume text:\n"${text}"`;
    if (jobTitle) userPrompt += `\nThis is for a ${jobTitle} role.`;
    if (context) userPrompt += `\nContext: ${context}`;

    const result = await callGemini(systemInstruction, userPrompt, 200);

    if (result && result.improved) {
      return res.json({ improved: result.improved });
    }

    // Fallback: return original text with minor improvement
    res.json({ improved: text });

  } catch (error) {
    console.error('AI improve error:', error.message);
    res.json({ improved: req.body.text });
  }
});

// =============================================
// 3. POST /fix-grammar — Grammar & tone fix
// =============================================
router.post('/fix-grammar', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length < 5) {
      return res.status(400).json({ error: 'Please provide text to fix (at least 5 characters).' });
    }

    const systemInstruction = `You are a professional editor specializing in resumes and business writing.
Your output MUST be valid JSON with this format: {"fixed": "your corrected text here", "changes": ["list of changes made"]}
Rules:
- Fix all grammar, spelling, and punctuation errors
- Improve sentence structure for clarity
- Maintain a professional, confident tone
- Keep the same meaning and length
- If no changes needed, return the original text`;

    const userPrompt = `Fix the grammar and improve the tone of this resume text:\n"${text}"`;

    const result = await callGemini(systemInstruction, userPrompt, 250);

    if (result && result.fixed) {
      return res.json({ fixed: result.fixed, changes: result.changes || [] });
    }

    res.json({ fixed: text, changes: [] });

  } catch (error) {
    console.error('AI grammar error:', error.message);
    res.json({ fixed: req.body.text, changes: [] });
  }
});

// =============================================
// Fallback Summary (when AI is unavailable)
// =============================================
function generateFallbackSummary(name, jobTitle, skills, experience) {
  const title = jobTitle || 'professional';
  const yearsExp = experience?.length
    ? `with ${experience.length}+ years of hands-on experience`
    : 'with a proven track record';
  const skillsStr = skills?.slice(0, 4).join(', ');
  const skillsPart = skillsStr ? ` Proficient in ${skillsStr}.` : '';

  return `Results-driven ${title} ${yearsExp} in delivering high-quality solutions.${skillsPart} Passionate about leveraging technical expertise to drive innovation and exceed organizational goals.`;
}

module.exports = router;
