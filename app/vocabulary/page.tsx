"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import vocabularyData from "@/data/vocabulary.json"
import { addToWeakList, removeFromWeakList, isInWeakList, saveStudyRecord } from "@/lib/storage"

type Card = typeof vocabularyData[0]
type Phase = "front" | "back" | "result"

export default function VocabularyPage() {
  const [cards] = useState<Card[]>(() => [...vocabularyData].sort(() => Math.random() - 0.5))
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>("front")
  const [correct, setCorrect] = useState(0)
  const [total, setTotal] = useState(0)
  const [weak, setWeak] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set()
    return new Set(vocabularyData.filter((c) => isInWeakList(c.id)).map((c) => c.id))
  })

  const card = cards[index]

  const flip = () => setPhase("back")

  const judge = useCallback(
    (known: boolean) => {
      const newCorrect = correct + (known ? 1 : 0)
      const newTotal = total + 1
      setCorrect(newCorrect)
      setTotal(newTotal)

      if (!known) {
        addToWeakList({ id: card.id, type: "vocabulary", word: card.word, addedAt: new Date().toISOString() })
        setWeak((prev) => new Set(prev).add(card.id))
      } else {
        removeFromWeakList(card.id)
        setWeak((prev) => {
          const next = new Set(prev)
          next.delete(card.id)
          return next
        })
      }

      if (index + 1 >= cards.length) {
        saveStudyRecord("vocabulary", newCorrect, newTotal)
        setPhase("result")
      } else {
        setIndex((i) => i + 1)
        setPhase("front")
      }
    },
    [card, correct, total, index, cards.length]
  )

  if (phase === "result") {
    const rate = Math.round((correct / total) * 100)
    return (
      <main className="min-h-screen p-6 max-w-2xl mx-auto flex flex-col items-center justify-center gap-6">
        <div className="text-5xl">🎉</div>
        <h2 className="text-2xl font-bold text-slate-800">セッション完了！</h2>
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 w-full text-center">
          <div className="text-6xl font-bold text-blue-500 mb-2">{rate}%</div>
          <div className="text-slate-500">{correct} / {total} 正解</div>
        </div>
        <Link href="/" className="w-full">
          <button className="w-full py-3 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors">
            トップに戻る
          </button>
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors text-sm">← 戻る</Link>
        <span className="text-slate-300">|</span>
        <span className="text-sm text-slate-500">{index + 1} / {cards.length}</span>
        <div className="flex-1 bg-slate-100 rounded-full h-1.5">
          <div
            className="bg-blue-500 h-1.5 rounded-full transition-all"
            style={{ width: `${((index + 1) / cards.length) * 100}%` }}
          />
        </div>
      </div>

      <div
        className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-6 min-h-64 flex flex-col items-center justify-center cursor-pointer hover:shadow-md transition-shadow"
        onClick={phase === "front" ? flip : undefined}
      >
        {phase === "front" ? (
          <div className="text-center">
            <div className="text-4xl font-bold text-slate-800 mb-2">{card.word}</div>
            <div className="text-sm text-slate-400 mt-4">タップして意味を確認</div>
          </div>
        ) : (
          <div className="text-center w-full">
            <div className="text-2xl font-bold text-slate-800 mb-3">{card.word}</div>
            <div className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm mb-4">{card.partOfSpeech}</div>
            <div className="text-xl text-slate-700 font-medium mb-4">{card.meaning}</div>
            <div className="bg-slate-50 rounded-xl p-4 text-left">
              <p className="text-slate-600 text-sm italic mb-1">{card.example}</p>
              <p className="text-slate-500 text-xs">{card.exampleJa}</p>
            </div>
          </div>
        )}
      </div>

      {phase === "back" && (
        <div className="flex gap-3">
          <button
            onClick={() => judge(false)}
            className="flex-1 py-4 rounded-xl bg-red-50 text-red-600 font-medium border border-red-100 hover:bg-red-100 transition-colors"
          >
            知らなかった
          </button>
          <button
            onClick={() => judge(true)}
            className="flex-1 py-4 rounded-xl bg-emerald-50 text-emerald-600 font-medium border border-emerald-100 hover:bg-emerald-100 transition-colors"
          >
            知っていた
          </button>
        </div>
      )}

      {phase === "front" && (
        <button
          onClick={flip}
          className="w-full py-4 rounded-xl bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors"
        >
          意味を見る
        </button>
      )}
    </main>
  )
}
