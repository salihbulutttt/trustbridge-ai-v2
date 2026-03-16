import { GoogleGenAI, Type } from "@google/genai";
import { DocType, VerificationStatus, AnalysisResult } from './types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// 1. Receipt Analysis
export const analyzeReceipt = async (
  base64Data: string, 
  expectedAmount: string, 
  expectedIban: string, 
  expectedName: string,
  mimeType: string
): Promise<{ isValid: boolean; reason: string }> => {
  try {
    const prompt = `
      Analyze this image. It is a bank transfer receipt.
      Check if the following details are present and reasonably match:
      - Receiver Name (or similar): ${expectedName}
      - IBAN (last 4 digits matching): ${expectedIban.slice(-4)}
      - Amount: ${expectedAmount}

      Return JSON with:
      - isValid (boolean)
      - reason (short text explaining why it is valid or invalid)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: { type: Type.BOOLEAN },
            reason: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      isValid: result.isValid ?? false,
      reason: result.reason || "Analiz edilemedi."
    };

  } catch (error) {
    console.error("Receipt analysis error:", error);
    return { isValid: false, reason: "Yapay zeka servisine erişilemedi." };
  }
};

// 2. Document Analysis (Seller Authority / Buyer Demand)
export const analyzeDocument = async (
  base64Data: string, 
  type: DocType, 
  projectName: string,
  mimeType: string
): Promise<AnalysisResult> => {
  try {
    const isSeller = type === DocType.SELLER_AUTH;
    const docName = isSeller ? "Satış Yetki Belgesi" : "Alım Talep/Teklif Formu";
    
    const prompt = `
      You are a professional real estate legal assistant. Analyze this document image.
      Context: This should be a "${docName}" regarding a project/property named "${projectName}".
      
      Tasks:
      1. Verify if the document seems visually legitimate (letterhead, formal layout).
      2. Check if it contains a signature (wet signature or e-signature visual).
      3. Check if it contains a stamp or official seal.
      4. Detect Risks: Look for mentions of "ipotek" (mortgage), "şerh" (restriction), "haciz" (foreclosure), "intifa" (usufruct), or any bans on sale.
      5. Assign a riskScore (0-100, where 100 is extremely risky or fraudulent).
      6. Provide riskComments in Turkish explaining any detected risks.
      7. Summarize the key intent of the document in Turkish (max 2 sentences).
      8. Assign a legitimacy score (0-100).
      
      Return JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            status: { type: Type.STRING, enum: ['GREEN', 'RED'] },
            legitimacyScore: { type: Type.INTEGER },
            riskScore: { type: Type.INTEGER },
            riskComments: { type: Type.STRING },
            signatureChecked: { type: Type.BOOLEAN },
            stampChecked: { type: Type.BOOLEAN }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    return {
      summary: result.summary || "Özet çıkarılamadı.",
      status: result.status === 'GREEN' ? VerificationStatus.GREEN : VerificationStatus.RED,
      legitimacyScore: result.legitimacyScore || 0,
      riskScore: result.riskScore || 0,
      riskComments: result.riskComments || "Herhangi bir kritik risk tespit edilmedi.",
      signatureChecked: result.signatureChecked || false,
      stampChecked: result.stampChecked || false,
    };

  } catch (error) {
    console.error("Document analysis error:", error);
    return {
      summary: "Hata: Belge okunamadı.",
      status: VerificationStatus.RED,
      legitimacyScore: 0,
      riskScore: 100,
      riskComments: "Sistem hatası veya geçersiz dosya tipi.",
      signatureChecked: false,
      stampChecked: false
    };
  }
};

// 3. Match Analysis
export const checkMatch = async (
  sellerSummary: string, 
  buyerSummary: string,
  projectName: string
): Promise<{ matchScore: number; matchDetails: string }> => {
  try {
    const prompt = `
      Compare these two document summaries for real estate transaction regarding "${projectName}".
      
      Seller Document Summary: "${sellerSummary}"
      Buyer Document Summary: "${buyerSummary}"
      
      Determine if they are referring to the same property/deal context.
      Calculcate a match score (0-100).
      Provide a short explanation in Turkish.
      
      Return JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.INTEGER },
            matchDetails: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      matchScore: result.matchScore || 0,
      matchDetails: result.matchDetails || "Eşleşme verisi alınamadı."
    };

  } catch (error) {
    return { matchScore: 0, matchDetails: "Analiz servisi hatası." };
  }
};

// 4. Tapu (Title Deed) Analysis
export const analyzeTapu = async (
  base64Data: string,
  mimeType: string
): Promise<{ address: string; area: string; zoning: string; owner: string }> => {
  try {
    const prompt = `
      Analyze this image. It is a Turkish Title Deed (Tapu).
      Extract the following information:
      - Address (Location/Mahalle)
      - Area Size (Yüzölçümü in m2)
      - Zoning Status (Nitelik - e.g., Arsa, Tarla)
      - Owner Name (Malik)
      
      Return JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            address: { type: Type.STRING },
            area: { type: Type.STRING },
            zoning: { type: Type.STRING },
            owner: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      address: result.address || "Tespit edilemedi",
      area: result.area || "-",
      zoning: result.zoning || "-",
      owner: result.owner || "Tespit edilemedi"
    };
  } catch (error) {
    console.error("Tapu analysis error:", error);
    return { address: "Hata", area: "-", zoning: "-", owner: "Hata" };
  }
};

// 5. Bidding Analysis (AI Comparison)
export const analyzeBiddingContext = async (
  property: string,
  bids: any[]
): Promise<string> => {
  try {
    const prompt = `
      You are an expert real estate consultant. Compare These ${bids.length} contractor bids for a project named "${property}".
      
      Bids:
      ${JSON.stringify(bids, null, 2)}
      
      Tasks:
      1. Rank the bids based on landowner profit and duration.
      2. Provide a 3-4 sentence Turkish summary recommending the best choice.
      3. Highlight any risks or notable terms.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });

    return response.text || "Analiz yapılamadı.";
  } catch (error) {
    return "Yapay zeka analiz servisinde bir hata oluştu.";
  }
};