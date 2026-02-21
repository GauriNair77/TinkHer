/**
 * AuraMap – Groq AI Routes 🤖🔥
 * Sahrdaya College of Engineering and Technology edition
 */

require("dotenv").config();
const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");

let groq;
try {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });
} catch (err) {
  console.error("Groq SDK init error:", err.message);
}

const COLLEGE = "Sahrdaya College of Engineering and Technology, Kodakara, Thrissur, Kerala";

// ── shared helper ──────────────────────────────────────────────────────────
async function chat(systemPrompt, userPrompt, maxTokens = 300) {
  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: maxTokens,
    temperature: 0.95,
  });
  return completion.choices[0].message.content.trim();
}

// ────────────────────────────────────────────────────────────────────────────
// POST /api/groq/roast-zone
// Body: { zone, dominantMood, stressScore, reportCount, dominantCrowd }
// Returns a savage, funny roast of the zone.
// ────────────────────────────────────────────────────────────────────────────
router.post("/roast-zone", async (req, res) => {
  const { zone, dominantMood, stressScore, reportCount, dominantCrowd } =
    req.body;
  try {
    const roast = await chat(
      `You are a brutally funny, sarcastic campus comedian at ${COLLEGE} who roasts campus zones.
       You speak like a sleep-deprived engineering student who lives on black coffee and Stack Overflow.
       Reference Kerala engineer culture, exam stress, and hostel life. Max 2-3 sentences. No hashtags.
       End with a dramatic emoji.`,
      `Roast this campus zone:
       Zone: ${zone}
       Dominant mood: ${dominantMood}
       Stress score: ${(stressScore * 100).toFixed(0)}%
       Crowd density: ${dominantCrowd}
       Number of vibes received: ${reportCount}`
    );
    res.json({ roast });
  } catch (err) {
    console.error("Groq roast error:", err.message);
    res.status(500).json({ roast: "Even AI refuses to roast this zone. That's how bad it is. 💀" });
  }
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/groq/vibe-summary
// Body: { zones: [...], campusStressPercent, topChillZone, mostIntenseZone }
// Returns a dramatic overall campus vibe summary.
// ────────────────────────────────────────────────────────────────────────────
router.post("/vibe-summary", async (req, res) => {
  const { campusStressPercent, topChillZone, mostIntenseZone, moodBreakdown } =
    req.body;
  try {
    const summary = await chat(
      `You are a theatrical campus news anchor reporting live from ${COLLEGE}, Thrissur, Kerala.
       You mix reality TV commentary, weather forecast energy, and Bigg Boss drama.
       Reference KTU exams, lab records, and Kerala engineering student culture. Be funny, chaotic, dramatic. 3-4 sentences max.`,
      `Current campus situation:
       Overall stress: ${campusStressPercent}%
       Chill zone: ${topChillZone}
       Chaos zone: ${mostIntenseZone}
       Mood breakdown: Happy=${moodBreakdown.happy}, Bored=${moodBreakdown.bored}, 
       Stressed=${moodBreakdown.stressed}, Unsafe=${moodBreakdown.unsafe}`
    );
    res.json({ summary });
  } catch (err) {
    res.status(500).json({ summary: "The campus vibe is so chaotic even the AI broke. Classic. 🔥" });
  }
});

// ────────────────────────────────────────────────────────────────────────────
// GET /api/groq/horoscope
// Returns a fake daily campus horoscope based on the current date vibe.
// ────────────────────────────────────────────────────────────────────────────
router.get("/horoscope", async (req, res) => {
  const zones = ["Library", "Cafeteria", "Sports Ground", "Hostel", "Main Building"];
  try {
    const horoscope = await chat(
      `You are a chaotic campus astrologer at Sahrdaya College of Engineering, Thrissur, Kerala.
       Give horoscopes for campus zones, not star signs. Mix astrology with KTU exam dread,
       lab records, Kerala engineering hostel life. One sentence per zone. Unhinged but funny.`,
      `Give a one-sentence daily horoscope for each of these campus zones today: 
       ${zones.join(", ")}. Format as JSON with zone names as keys.`,
      400
    );
    // Try to parse JSON, fallback to raw text
    try {
      const parsed = JSON.parse(horoscope.replace(/```json|```/g, "").trim());
      res.json({ horoscope: parsed });
    } catch {
      res.json({ horoscope: { raw: horoscope } });
    }
  } catch (err) {
    res.status(500).json({ horoscope: { raw: "Mercury is in retrograde and so is the campus wifi. Deal with it. 🪐" } });
  }
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/groq/therapist
// Body: { mood, zone }
// Returns hilariously bad therapy advice.
// ────────────────────────────────────────────────────────────────────────────
router.post("/therapist", async (req, res) => {
  const { mood, zone } = req.body;
  try {
    const advice = await chat(
      `You are Dr. AuraBot, the AI therapist of ${COLLEGE}. You give ridiculous,
       over-the-top advice mixing therapy-speak, Gen-Z slang, and Kerala engineering student culture.
       Reference KTU exams, lab records, WiFi problems, and hostel food trauma.
       2-3 sentences. End with a supportive but chaotic emoji.`,
      `Student is feeling "${mood}" at the "${zone}". Give them your signature 
       unhinged therapy advice.`
    );
    res.json({ advice });
  } catch (err) {
    res.status(500).json({
      advice: "Have you tried turning yourself off and on again? Works for computers. 🧠✨",
    });
  }
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/groq/confession
// Body: { zone, mood }
// Returns a funny auto-generated "anonymous confession" for the zone.
// ────────────────────────────────────────────────────────────────────────────
router.post("/confession", async (req, res) => {
  const { zone, mood } = req.body;
  try {
    const confession = await chat(
      `You are an anonymous confession generator for ${COLLEGE} students.
       Generate ONE funny, painfully relatable confession about being in this campus zone feeling this mood.
       Reference KTU exams, lab records, the WiFi, hostel food, or department-specific struggles.
       Sound like an authentic Sahrdaya engineering student. 1-2 sentences. No names.`,
      `Zone: ${zone}, Mood: ${mood}`
    );
    res.json({ confession });
  } catch (err) {
    res.status(500).json({
      confession: "I've been in the library for 6 hours and I've read the same paragraph 47 times. Send help. 📚",
    });
  }
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/groq/survival-guide
// Body: { zone, stressScore, dominantMood }
// Returns a funny survival guide for entering a zone.
// ────────────────────────────────────────────────────────────────────────────
router.post("/survival-guide", async (req, res) => {
  const { zone, stressScore, dominantMood } = req.body;
  try {
    const guide = await chat(
      `You are a dramatic survival guide writer narrating a nature documentary about ${COLLEGE}.
       Give 3 bullet-point tips for surviving this campus zone right now.
       Reference Kerala engineering culture, KTU exams, lab records, and campus-specific dangers.
       Be sarcastic, funny, weirdly specific. Each tip max 1 sentence.`,
      `Zone: ${zone}, Stress level: ${(stressScore * 100).toFixed(0)}%, 
       Dominant mood: ${dominantMood}`
    );
    res.json({ guide });
  } catch (err) {
    res.status(500).json({ guide: "• Don't make eye contact\n• Carry snacks\n• Trust no one" });
  }
});

// ────────────────────────────────────────────────────────────────────────────
// GET /api/groq/campus-headline
// Generates a breaking news headline about the campus vibe.
// ────────────────────────────────────────────────────────────────────────────
router.get("/campus-headline", async (req, res) => {
  try {
    const headline = await chat(
      `You are the satirical headline writer for The Sahrdaya Struggle, a campus newspaper.
       Generate ONE absurd, funny breaking news headline about life at Sahrdaya College of Engineering.
       Reference KTU exams, lab records, WiFi outages, hostel food, Kerala culture.
       Make it sound like actual news but completely unhinged. Include a subheadline.
       Format: { "headline": "...", "subheadline": "..." } as JSON.`,
      `Write a breaking news headline about current campus mood and stress levels.`,
      150
    );
    try {
      const parsed = JSON.parse(headline.replace(/```json|```/g, "").trim());
      res.json(parsed);
    } catch {
      res.json({
        headline: "LOCAL LIBRARY DECLARES EMOTIONAL STATE OF EMERGENCY",
        subheadline: "Students report WiFi down; campus descends into chaos",
      });
    }
  } catch (err) {
    res.status(500).json({
      headline: "AI REPORTER BREAKS DOWN ON LIVE CAMPUS FEED",
      subheadline: "Groq unavailable; humans forced to cope alone",
    });
  }
});

module.exports = router;
