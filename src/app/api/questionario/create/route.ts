import { NextResponse } from 'next/server'
import { postQuestionario } from '@/app/service/quest-service'

export async function POST(request: Request) {
    try {
        const body = await request.json()

        const data = await postQuestionario(body)

        return NextResponse.json(data)
    } catch (e) {
        return NextResponse.json({ e: 'Error'}, { status: 500 })
    }
}