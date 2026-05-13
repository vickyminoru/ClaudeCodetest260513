import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q')

  if (!query) {
    return NextResponse.json({ error: 'Query is required' }, { status: 400 })
  }

  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&langRestrict=ja&maxResults=8&orderBy=relevance`

  const res = await fetch(url)
  if (!res.ok) {
    return NextResponse.json({ error: 'Failed to search books' }, { status: 500 })
  }

  const data = await res.json()

  const books = (data.items || []).map((item: any) => ({
    id: item.id,
    title: item.volumeInfo?.title || 'タイトル不明',
    authors: item.volumeInfo?.authors || [],
    isbn:
      item.volumeInfo?.industryIdentifiers?.find((id: any) => id.type === 'ISBN_13')?.identifier ||
      item.volumeInfo?.industryIdentifiers?.find((id: any) => id.type === 'ISBN_10')?.identifier ||
      null,
    thumbnail: item.volumeInfo?.imageLinks?.thumbnail?.replace('http://', 'https://') || null,
    publishedDate: item.volumeInfo?.publishedDate || null,
    description: item.volumeInfo?.description?.slice(0, 100) || null,
  }))

  return NextResponse.json(books)
}
