
import { GoogleGenAI } from "@google/genai";
import { Message, UserData, Car } from "../types";
import { STOCK } from "../constants";

/**
 * Zoekt naar de API-sleutel op alle mogelijke plekken waar Vercel of Vite ze kan laten.
 */
const getApiKey = () => {
  try {
    // 1. Check de standaard Vite methode (meest gebruikelijk)
    const viteKey = (import.meta as any).env?.VITE_API_KEY;
    if (viteKey) return viteKey;

    // 2. Check de Vercel/Node methode (indien de bundler dit ondersteunt)
    if (typeof process !== 'undefined' && process.env) {
      const pEnv = process.env as any;
      const key = pEnv.API_KEY || pEnv.NEXT_PUBLIC_API_KEY || pEnv.VITE_API_KEY;
      if (key) return key;
    }
    
    // 3. Check window (voor directe injectie via script tags)
    const win = window as any;
    return win.API_KEY || win.VITE_API_KEY || "";
  } catch (e) {
    return "";
  }
};

export async function laadVoorraad(): Promise<void> {
  try {
    const proxy = "https://api.allorigins.win/raw?url=";
    const targetUrl = "https://wimprins.nl/vehicles.json?task=inventory&rid=10&world=all&page=1&limit=999";

    const response = await fetch(proxy + encodeURIComponent(targetUrl));
    if (!response.ok) throw new Error("Voorraad laden mislukt");
    
    const data = await response.json();
    if (!data || !data.inventory) return;

    const parser = new DOMParser();
    const gevonden = data.inventory
      .map((html: string) => {
        const doc = parser.parseFromString(html, "text/html");
        const a = doc.querySelector("a");
        const href = a?.getAttribute("href") || "";
        if (!href || href.length < 5) return null;

        const specs: Record<string, string> = {};
        doc.querySelectorAll('dt').forEach(dt => {
          const dd = dt.nextElementSibling;
          if (dd) specs[dt.textContent?.trim() || ''] = dd.textContent?.trim() || '';
        });

        const alleText = doc.body.textContent || "";
        const prijsMatch = alleText.match(/€\s*[\d\.,]+/);

        return {
          id: href.split("-").pop() || Math.random().toString(),
          brand: (doc.querySelector("h2, h3")?.textContent || "").split(" ")[0],
          model: (doc.querySelector("h2, h3")?.textContent || "").split(" ").slice(1).join(" "),
          year: parseInt(specs['Bouwjaar'] || "0"),
          price: prijsMatch ? prijsMatch[0].replace(/\s/g, "") : "Op aanvraag",
          mileage: specs['KM-stand'] || "",
          power: "", fuel: "", color: specs['Kleur'] || "",
          displacement: "", cylinders: "",
          url: "https://wimprins.nl" + href,
          imageUrl: doc.querySelector("img")?.src?.replace("http://localhost", "https://wimprins.nl") || "",
          description: ""
        };
      })
      .filter(Boolean);

    STOCK.length = 0;
    STOCK.push(...gevonden);
  } catch (e) {
    console.error("Voorraad-fout:", e);
  }
}

export async function getChatResponse(userMessage: string, history: Message[], userData?: UserData): Promise<string> {
  const key = getApiKey();
  
  if (!key) {
    console.error("Geen API_KEY gevonden.");
    return "Systeemmelding: De AI-module is niet geconfigureerd. Voeg een API_KEY toe in Vercel.";
  }

  try {
    // Initialiseer Gemini HIER in de functie. 
    // Als we dit buiten de functie doen en de 'key' is leeg, crasht de hele app direct bij het laden.
    const ai = new GoogleGenAI({ apiKey: key });

    const voorraadLijst = STOCK.slice(0, 30).map(a =>
      `${a.brand} ${a.model} (${a.year}) - ${a.price}`
    ).join("\n");

    const SYSTEM_INSTRUCTION = `Je bent de Prins Verkoopadviseur. Spreek hoffelijk en kort.
    Klant: ${userData?.name || 'Klant'}.
    Voorraad:
    ${voorraadLijst}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(m => ({ 
          role: m.role === 'user' ? 'user' : 'model' as any, 
          parts: [{ text: m.text }] 
        })),
        { role: 'user' as any, parts: [{ text: userMessage }] }
      ],
      config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.7 }
    });

    return response.text || "Ik kan momenteel geen antwoord formuleren.";
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    return "De verbinding met mijn geheugen is onderbroken. Probeert u het later nog eens?";
  }
}
