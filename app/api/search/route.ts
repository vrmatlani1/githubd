import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { dpdpData } from "@/lib/dpdpData";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const { query } = await req.json();

        if (!query) {
            return NextResponse.json({ error: "Query is required" }, { status: 400 });
        }

        // Flatten sections for searching
        const allSections = dpdpData.chapters.flatMap((chapter) =>
            chapter.sections.map((section) => ({
                ...section,
                chapterTitle: chapter.title,
                chapterNumber: chapter.number,
            }))
        );

        // Simple keyword search
        const searchResults = allSections.filter((section) =>
            section.content.toLowerCase().includes(query.toLowerCase()) ||
            section.title.toLowerCase().includes(query.toLowerCase())
        );

        // Limit results
        const relevantSections = searchResults.slice(0, 5);

        // Generate AI answer
        let answer = "I couldn't find specific information about that in the relevant sections found.";

        if (process.env.GEMINI_API_KEY) {
            try {
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                const context = relevantSections
                    .map((s) => `Section ${s.number} (${s.title}): ${s.content}`)
                    .join("\n\n");

                const prompt = `
            Based on the following sections of the Digital Personal Data Protection Act, 2023, answer the user's question.
            If the answer is not in the context, say so.
            
            Context:
            ${context}
            
            Question: ${query}
            
            Answer:
            `;

                const result = await model.generateContent(prompt);
                const response = await result.response;
                answer = response.text();
            } catch (e) {
                console.error("Gemini Error", e);
                answer = "Sorry, I couldn't generate an AI answer at this time, but here are the relevant sections.";
            }
        }

        return NextResponse.json({
            answer,
            relevantSections: relevantSections.map((s) => ({
                number: s.number,
                title: s.title,
                content: s.content,
                chapterId: s.chapterNumber, // Using chapterNumber as ID
            })),
        });
    } catch (error) {
        console.error("Search error:", error);
        return NextResponse.json(
            { error: "Failed to process search request" },
            { status: 500 }
        );
    }
}
