'use client'

import { useState, useEffect, useCallback } from 'react'

interface Book {
  id: string
  title: string
  authors: string[]
  isbn: string | null
  thumbnail: string | null
  publishedDate: string | null
  description: string | null
}

interface LibKey {
  [libraryName: string]: string
}

interface SystemAvailability {
  status: string
  libkey: LibKey
  reserveurl?: string
}

interface AvailabilityResult {
  session?: string
  continue?: number
  books?: {
    [isbn: string]: {
      [systemId: string]: SystemAvailability
    }
  }
  error?: string
}

interface PokemonStat {
  name: string
  value: number
}

interface Pokemon {
  id: number
  name: string
  japaneseName: string
  sprites: {
    front_default: string | null
    official: string | null
  }
  types: string[]
  height: number
  weight: number
  stats: PokemonStat[]
}

const TYPE_COLORS: Record<string, string> = {
  normal: 'bg-gray-400',
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  electric: 'bg-yellow-400',
  grass: 'bg-green-500',
  ice: 'bg-cyan-400',
  fighting: 'bg-red-700',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-500',
  rock: 'bg-yellow-700',
  ghost: 'bg-purple-800',
  dragon: 'bg-indigo-600',
  dark: 'bg-gray-700',
  steel: 'bg-gray-500',
  fairy: 'bg-pink-400',
}

const TYPE_LABELS: Record<string, string> = {
  normal: 'ノーマル',
  fire: 'ほのお',
  water: 'みず',
  electric: 'でんき',
  grass: 'くさ',
  ice: 'こおり',
  fighting: 'かくとう',
  poison: 'どく',
  ground: 'じめん',
  flying: 'ひこう',
  psychic: 'エスパー',
  bug: 'むし',
  rock: 'いわ',
  ghost: 'ゴースト',
  dragon: 'ドラゴン',
  dark: 'あく',
  steel: 'はがね',
  fairy: 'フェアリー',
}

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'こうげき',
  defense: 'ぼうぎょ',
  'special-attack': 'とくこう',
  'special-defense': 'とくぼう',
  speed: 'すばやさ',
}

const STATUS_STYLES: Record<string, string> = {
  貸出可: 'bg-green-100 text-green-700 border border-green-300',
  蔵書あり: 'bg-green-100 text-green-700 border border-green-300',
  貸出中: 'bg-red-100 text-red-700 border border-red-300',
  予約中: 'bg-orange-100 text-orange-700 border border-orange-300',
  館内のみ: 'bg-blue-100 text-blue-700 border border-blue-300',
}

export default function Home() {
  const [query, setQuery] = useState('')
  const [books, setBooks] = useState<Book[]>([])
  const [booksLoading, setBooksLoading] = useState(false)
  const [booksError, setBooksError] = useState<string | null>(null)

  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [availability, setAvailability] = useState<AvailabilityResult | null>(null)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  const [pokemon, setPokemon] = useState<Pokemon[]>([])
  const [pokemonLoading, setPokemonLoading] = useState(false)

  const fetchPokemon = useCallback(async () => {
    setPokemonLoading(true)
    try {
      const res = await fetch('/api/pokemon')
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      setPokemon(data)
    } catch {
      // silently fail, keep existing
    } finally {
      setPokemonLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPokemon()
  }, [fetchPokemon])

  const searchBooks = async () => {
    if (!query.trim()) return
    setBooksLoading(true)
    setBooksError(null)
    setBooks([])
    setSelectedBook(null)
    setAvailability(null)

    try {
      const res = await fetch(`/api/books?q=${encodeURIComponent(query)}`)
      if (!res.ok) throw new Error('検索に失敗しました')
      const data = await res.json()
      setBooks(data)
      if (data.length === 0) setBooksError('該当する本が見つかりませんでした')
    } catch (e: any) {
      setBooksError(e.message || '検索エラーが発生しました')
    } finally {
      setBooksLoading(false)
    }
  }

  const checkAvailability = async (book: Book) => {
    setSelectedBook(book)
    setAvailability(null)

    if (!book.isbn) {
      setAvailability({ error: 'この本のISBNが取得できないため、在庫確認ができません' })
      return
    }

    setAvailabilityLoading(true)
    try {
      const res = await fetch(`/api/availability?isbn=${book.isbn}`)
      if (!res.ok) throw new Error('在庫確認に失敗しました')
      const data = await res.json()
      setAvailability(data)
    } catch (e: any) {
      setAvailability({ error: e.message || '在庫確認エラーが発生しました' })
    } finally {
      setAvailabilityLoading(false)
    }
  }

  const renderAvailability = () => {
    if (!availability) return null
    if (availability.error) {
      return (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-orange-600 text-sm">
          ⚠️ {availability.error}
        </div>
      )
    }
    if (!availability.books) return null

    const allLibKeys: LibKey = {}
    Object.values(availability.books).forEach((systems) => {
      Object.values(systems).forEach((info) => {
        if (info.libkey) {
          Object.assign(allLibKeys, info.libkey)
        }
      })
    })

    if (Object.keys(allLibKeys).length === 0) {
      return (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-500 text-sm">
          江東区図書館には蔵書が見つかりませんでした
        </div>
      )
    }

    return (
      <div className="space-y-2">
        {Object.entries(allLibKeys).map(([library, status]) => (
          <div
            key={library}
            className="flex justify-between items-center bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm"
          >
            <span className="text-gray-700 font-medium text-sm">{library}</span>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                STATUS_STYLES[status] || 'bg-gray-100 text-gray-600 border border-gray-200'
              }`}
            >
              {status}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <span className="text-4xl">📚</span>
            <div>
              <h1 className="text-2xl font-bold">江東区図書館検索</h1>
              <p className="text-blue-200 text-sm mt-0.5">東京都江東区の図書館で本を探そう</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Search Section */}
        <section className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            🔍 本を検索
          </h2>
          <div className="flex gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchBooks()}
              placeholder="タイトルや著者名で検索..."
              className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:border-blue-400 transition-colors text-sm"
            />
            <button
              onClick={searchBooks}
              disabled={booksLoading || !query.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm whitespace-nowrap"
            >
              {booksLoading ? '検索中...' : '検索'}
            </button>
          </div>

          {booksLoading && (
            <div className="mt-4 flex items-center gap-3 text-gray-500 text-sm">
              <div className="animate-spin w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full" />
              本を検索しています...
            </div>
          )}

          {booksError && (
            <p className="mt-4 text-orange-500 text-sm">{booksError}</p>
          )}
        </section>

        {/* Book Results */}
        {books.length > 0 && (
          <section className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              検索結果 <span className="text-blue-500 font-normal text-base">({books.length}件)</span>
            </h2>
            <p className="text-xs text-gray-400 mb-4">本をクリックして江東区図書館の在庫を確認</p>
            <div className="space-y-3">
              {books.map((book) => (
                <div
                  key={book.id}
                  onClick={() => checkAvailability(book)}
                  className={`flex gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md ${
                    selectedBook?.id === book.id
                      ? 'border-blue-400 bg-blue-50'
                      : 'border-gray-100 hover:border-blue-200 hover:bg-gray-50'
                  }`}
                >
                  {book.thumbnail ? (
                    <img
                      src={book.thumbnail}
                      alt={book.title}
                      className="w-14 h-20 object-cover rounded-lg shadow-sm flex-shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-20 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-gray-300 text-2xl">
                      📖
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 text-sm leading-snug">{book.title}</h3>
                    {book.authors.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">{book.authors.join(', ')}</p>
                    )}
                    {book.publishedDate && (
                      <p className="text-xs text-gray-400 mt-0.5">{book.publishedDate}</p>
                    )}
                    {book.isbn ? (
                      <p className="text-xs text-blue-400 mt-0.5">ISBN: {book.isbn}</p>
                    ) : (
                      <p className="text-xs text-orange-400 mt-0.5">ISBN未取得</p>
                    )}
                  </div>
                  <div className="flex items-center text-blue-400 flex-shrink-0">
                    <span className="text-lg">›</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Availability */}
        {selectedBook && (
          <section className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
              🏛️ 江東区図書館の在庫状況
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              「{selectedBook.title}」
            </p>

            {availabilityLoading ? (
              <div className="text-center py-10">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full" />
                <p className="mt-3 text-gray-500 text-sm">在庫を確認中...（最大20秒かかる場合があります）</p>
              </div>
            ) : (
              renderAvailability()
            )}
          </section>
        )}

        {/* Pokemon Section */}
        <section className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              🎮 今日のポケモン
            </h2>
            <button
              onClick={fetchPokemon}
              disabled={pokemonLoading}
              className="bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-800 font-semibold px-4 py-2 rounded-xl transition-colors text-sm flex items-center gap-1"
            >
              <span className={pokemonLoading ? 'animate-spin inline-block' : ''}>🔄</span>
              {pokemonLoading ? '読込中...' : '別のポケモン'}
            </button>
          </div>

          {pokemonLoading && pokemon.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin inline-block w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full" />
              <p className="mt-3 text-gray-500 text-sm">ポケモンを探しています...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {pokemon.map((p) => (
                <div
                  key={p.id}
                  className="bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-200 rounded-2xl p-6 text-center"
                >
                  <div className="relative">
                    {p.sprites.official || p.sprites.front_default ? (
                      <img
                        src={p.sprites.official || p.sprites.front_default || ''}
                        alt={p.name}
                        className="w-36 h-36 mx-auto object-contain drop-shadow-md"
                      />
                    ) : (
                      <div className="w-36 h-36 mx-auto bg-gray-100 rounded-full flex items-center justify-center text-5xl">
                        ❓
                      </div>
                    )}
                    <span className="absolute top-0 right-0 text-xs text-gray-400 font-mono">
                      #{String(p.id).padStart(4, '0')}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold text-gray-800 mt-3">{p.japaneseName}</h3>
                  <p className="text-gray-400 text-xs mt-0.5 capitalize">{p.name}</p>

                  <div className="flex justify-center gap-2 mt-3">
                    {p.types.map((type) => (
                      <span
                        key={type}
                        className={`text-white text-xs font-bold px-3 py-1 rounded-full ${
                          TYPE_COLORS[type] || 'bg-gray-400'
                        }`}
                      >
                        {TYPE_LABELS[type] || type}
                      </span>
                    ))}
                  </div>

                  <div className="flex justify-center gap-6 mt-3 text-xs text-gray-500">
                    <span>高さ {(p.height / 10).toFixed(1)}m</span>
                    <span>重さ {(p.weight / 10).toFixed(1)}kg</span>
                  </div>

                  <div className="mt-4 space-y-1.5 text-left">
                    {p.stats.map((stat) => (
                      <div key={stat.name} className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 w-16 flex-shrink-0">
                          {STAT_LABELS[stat.name] || stat.name}
                        </span>
                        <div className="flex-1 bg-gray-100 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-yellow-400 to-orange-400 h-2 rounded-full transition-all"
                            style={{ width: `${Math.min((stat.value / 255) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-600 w-8 text-right">
                          {stat.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <footer className="text-center py-6 text-gray-400 text-xs">
        <p>
          図書館データ:{' '}
          <a href="https://calil.jp" className="hover:text-blue-400 underline" target="_blank" rel="noreferrer">
            カーリル
          </a>{' '}
          | ポケモンデータ:{' '}
          <a href="https://pokeapi.co" className="hover:text-blue-400 underline" target="_blank" rel="noreferrer">
            PokéAPI
          </a>
        </p>
      </footer>
    </main>
  )
}
