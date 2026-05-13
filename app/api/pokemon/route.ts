import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const TOTAL_POKEMON = 1025

export async function GET() {
  const ids = new Set<number>()
  while (ids.size < 2) {
    ids.add(Math.floor(Math.random() * TOTAL_POKEMON) + 1)
  }

  const pokemonData = await Promise.all(
    Array.from(ids).map(async (id) => {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, {
        next: { revalidate: 0 },
      })
      if (!res.ok) throw new Error(`Failed to fetch pokemon ${id}`)
      const data = await res.json()

      const speciesRes = await fetch(data.species.url)
      const speciesData = await speciesRes.json()
      const japaneseName =
        speciesData.names.find((n: any) => n.language.name === 'ja-Hrkt')?.name ||
        speciesData.names.find((n: any) => n.language.name === 'ja')?.name ||
        data.name

      return {
        id: data.id,
        name: data.name,
        japaneseName,
        sprites: {
          front_default: data.sprites.front_default,
          official: data.sprites.other?.['official-artwork']?.front_default || null,
        },
        types: data.types.map((t: any) => t.type.name),
        height: data.height,
        weight: data.weight,
        stats: data.stats.map((s: any) => ({
          name: s.stat.name,
          value: s.base_stat,
        })),
      }
    })
  )

  return NextResponse.json(pokemonData)
}
