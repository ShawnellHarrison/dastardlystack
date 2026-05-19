import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

export async function summarizeText(text: string): Promise<string> {
  const prompt = `Summarize this text concisely:\n\n${text}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function rewriteText(text: string, tone: 'formal' | 'casual' | 'creative' | 'professional'): Promise<string> {
  const prompt = `Rewrite this text in a ${tone} tone:\n\n${text}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function continueWriting(text: string): Promise<string> {
  const prompt = `Continue this writing naturally. Only provide the continuation, not the original text:\n\n${text}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function fixGrammar(text: string): Promise<string> {
  const prompt = `Fix any grammar, spelling, and punctuation errors in this text. Keep the same tone and style:\n\n${text}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function expandText(text: string): Promise<string> {
  const prompt = `Expand this text with more details and elaboration while maintaining the same tone:\n\n${text}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function simplifyText(text: string): Promise<string> {
  const prompt = `Simplify this text to make it easier to understand:\n\n${text}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export interface FoodDetectionResult {
  isFood: boolean;
  category: string;
  itemName: string;
}

export interface ExtractedFoodItem {
  name: string;
  category: string;
}

export async function detectFoodItem(text: string): Promise<FoodDetectionResult> {
  const prompt = `Analyze this text and determine if it's a food or grocery item: "${text}"

Respond ONLY with valid JSON in this exact format:
{
  "isFood": true or false,
  "category": "Produce" or "Dairy" or "Meat" or "Bakery" or "Pantry" or "Beverages" or "Snacks" or "Frozen" or "Other",
  "itemName": "cleaned up item name"
}

Rules:
- If it's clearly a food/grocery item, set isFood to true
- Choose the most appropriate category
- Clean up the item name (capitalize properly, fix spelling)
- If it's not food, set isFood to false and category to "Other"`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        isFood: parsed.isFood ?? false,
        category: parsed.category ?? 'Other',
        itemName: parsed.itemName ?? text
      };
    }

    return { isFood: false, category: 'Other', itemName: text };
  } catch (error) {
    console.error('Food detection failed:', error);
    return { isFood: true, category: 'Other', itemName: text };
  }
}

export async function extractFoodItems(text: string): Promise<ExtractedFoodItem[]> {
  const prompt = `Analyze this text and extract any food or grocery items mentioned: "${text}"

Respond ONLY with valid JSON in this exact format:
{
  "items": [
    {"name": "item name", "category": "category"},
    {"name": "item name", "category": "category"}
  ]
}

Categories: Produce, Dairy, Meat, Bakery, Pantry, Beverages, Snacks, Frozen, Other

Rules:
- Extract ONLY food and grocery items
- Clean up item names (capitalize properly)
- Choose the most appropriate category for each item
- If no food items are found, return an empty items array`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.items ?? [];
    }

    return [];
  } catch (error) {
    console.error('Food extraction failed:', error);
    return [];
  }
}

export interface TaskCategoryResult {
  category: string;
  confidence: number;
}

export async function detectTaskCategory(taskText: string): Promise<TaskCategoryResult> {
  const prompt = `Analyze this task and determine its category: "${taskText}"

Respond ONLY with valid JSON in this exact format:
{
  "category": "category name",
  "confidence": 0.95
}

Available categories:
- Work: Professional tasks, meetings, projects, deadlines, work-related activities
- Home: Household chores, cleaning, maintenance, home improvement
- Personal: Self-care, hobbies, personal development, social activities
- Health: Exercise, medical appointments, wellness, fitness
- Finance: Bills, budgeting, banking, financial planning
- Shopping: Buying items, errands, grocery shopping
- Family: Family activities, childcare, family events
- Education: Learning, studying, courses, training
- Other: Tasks that don't fit other categories

Rules:
- Choose the MOST appropriate single category
- Confidence should be between 0 and 1 (e.g., 0.85 for high confidence)
- Consider keywords and context
- Be concise and accurate`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        category: parsed.category ?? 'Other',
        confidence: parsed.confidence ?? 0.5
      };
    }

    return { category: 'Other', confidence: 0.5 };
  } catch (error) {
    console.error('Task categorization failed:', error);
    return { category: 'Other', confidence: 0.5 };
  }
}
