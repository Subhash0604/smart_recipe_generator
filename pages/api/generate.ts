import type { NextApiRequest, NextApiResponse } from "next";

const post = async (req: NextApiRequest, res: NextApiResponse) => {
  const { ingredients, cookTime } = req.body as {
    ingredients: string[];
    cookTime: number;
  };

  const prompt = `I have these ingredients: ${ingredients.join(
    ", "
  )}. Suggest 3 different recipes I can cook in under ${cookTime} minutes.`;

   
  const apiKey = process.env.GEMINI_API_KEY;
  const model = "gemini-2.5-flash-preview-09-2025";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const systemInstruction = "You are a concise recipe suggestion expert. You must provide exactly 3 distinct recipe ideas, each described in a single paragraph. Do not use decorative introductory or concluding phrases, ingredient lists, step-by-step instructions, or any numbering/bullet points. Just the description of the recipe concept in 3 separate paragraphs.";

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: {
        parts: [{ text: systemInstruction }]
    },
     
    tools: [{ google_search: {} }],
  };

  try {
     const MAX_RETRIES = 3;
    let response;
    let data;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        data = await response.json();
        break; 
      } else if (attempt < MAX_RETRIES - 1) {
        
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
         
        throw new Error(`API call failed with status: ${response.status}`);
      }
    }
    
    if (!data) {
        return res.status(500).json({ error: "Failed to get a response from the API after retries." });
    }

    console.log("API response:", data);

     
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!content) {
   
      if (data.error) {
        console.error("Gemini API Error:", data.error);
        return res.status(data.error.code || 500).json({ error: data.error.message || "Error calling Gemini API" });
      }
      return res.status(500).json({ error: "No content returned from API" });
    }

     
    const recipes = content
      .split("\n")
      .map((line: string) => line.trim())
      .filter((line: string) => line.length > 0);

   
    res.status(200).json({
      recipes: recipes.slice(0, 3),
    });
  } catch (err) {
    console.error("API error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  switch (req.method) {
    case "POST":
      await post(req, res);
      break;
    default:
      res.status(405).end();
  }
};

export default handler;