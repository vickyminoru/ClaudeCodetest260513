import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const CALIL_APPKEY = 'd771b1dd0732e0f8b7db219cc2eee439'
const SYSTEM_ID = 'Tokyo_Koto'

async function pollCalil(session: string, retries = 0): Promise<any> {
  if (retries > 10) {
    throw new Error('Polling timeout')
  }
  await new Promise((r) => setTimeout(r, 2000))

  const url = `https://api.calil.jp/check?appkey=${CALIL_APPKEY}&session=${encodeURIComponent(session)}&format=json&callback=no`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Calil poll failed')

  const data = await res.json()
  if (data.continue === 1) {
    return pollCalil(session, retries + 1)
  }
  return data
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const isbn = searchParams.get('isbn')

  if (!isbn) {
    return NextResponse.json({ error: 'ISBN is required' }, { status: 400 })
  }

  const url = `https://api.calil.jp/check?appkey=${CALIL_APPKEY}&isbn=${encodeURIComponent(isbn)}&systemid=${SYSTEM_ID}&format=json&callback=no`

  const res = await fetch(url)
  if (!res.ok) {
    return NextResponse.json({ error: 'Calil API request failed' }, { status: 500 })
  }

  let data = await res.json()
  if (data.continue === 1) {
    data = await pollCalil(data.session)
  }

  return NextResponse.json(data)
}
