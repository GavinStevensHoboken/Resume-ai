import { NextRequest } from "next/server";
import openai from "@/lib/openai";

export async function POST(req: NextRequest){
    const {resume, jd} = await req.json()

    const stream = await openai.chat.completions.create({
        model: 'gpt-5.4-mini',
        max_completion_tokens: 1000,
        stream: true,
        messages:[
            {
                role: 'system',
                content: `You are a professional consulting advisor, 
                specialized in analyzing resume and giving matching scores`
            },
            {
                role: 'user',
                content: `resume content: ${resume}\n\njob description: ${jd}
                \n\nplease analyze the matching grade and give optimization advice`
            }
        ]
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
        async start(controller){
            for await (const chunk of stream){
                const text = chunk.choices[0]?.delta?.content || ''
                if (text){
                    controller.enqueue(encoder.encode(text))
                }
            }
            controller.close()
        }
    })

    return new Response(readable, {
        headers:{'Content-Type': 'text/plain; charset=utf-8'}
    })
}