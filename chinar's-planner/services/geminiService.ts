import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Task, DayPlan, UserPreferences, ScheduleType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const scheduleBlockSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    startTime: { type: Type.STRING, description: "Start time in HH:MM AM/PM format" },
    endTime: { type: Type.STRING, description: "End time in HH:MM AM/PM format" },
    activity: { type: Type.STRING, description: "The name of the activity or task" },
    type: { 
      type: Type.STRING, 
      enum: [ScheduleType.WORK, ScheduleType.BREAK, ScheduleType.PERSONAL, ScheduleType.ROUTINE],
      description: "Category of the activity"
    },
    description: { type: Type.STRING, description: "Short rationale or tip for this block" }
  },
  required: ["startTime", "endTime", "activity", "type"]
};

const dayPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "A motivational summary of the day's plan" },
    schedule: {
      type: Type.ARRAY,
      items: scheduleBlockSchema
    }
  },
  required: ["summary", "schedule"]
};

export const generateDayPlan = async (tasks: Task[], prefs: UserPreferences): Promise<DayPlan> => {
  const taskListString = tasks
    .filter(t => !t.completed)
    .map(t => `- ${t.title} (Priority: ${t.priority})`)
    .join("\n");

  const prompt = `
    Act as a world-class productivity coach. 
    Create a realistic daily schedule based on the following tasks and preferences.
    
    User Preferences:
    - Start Day: ${prefs.startTime}
    - End Day: ${prefs.endTime}
    - Focus for today: ${prefs.focus || "General Productivity"}
    - Include Breaks: ${prefs.includeBreaks ? "Yes" : "No"}

    Tasks to schedule:
    ${taskListString}

    Rules:
    1. Group related tasks if possible.
    2. Insert breaks intelligently (e.g., Pomodoro or after deep work).
    3. Ensure high priority tasks are tackled during peak energy times (usually morning).
    4. Fill gaps with routine or personal items if needed to make a complete day.
    5. Be realistic with durations.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: dayPlanSchema,
        systemInstruction: "You are a helpful, precise, and encouraging productivity assistant."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as DayPlan;
  } catch (error) {
    console.error("Error generating plan:", error);
    throw error;
  }
};