"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { getWeakList, removeFromWeakList, WeakItem } from "@/lib/storage"

const typeLabels: Record<WeakItem["type"], { label: string; color: string }> = {
  vocabulary: { label: "語彙", color: "bg-blue-50 text-blue-600" },
  grammar: { label: "文法", color: "bg-emerald-50 text-emerald-600" },
  reading: { label: "リーディング", color: "bg-violet-50 text-violet-600" },
}

export default function WeakListPage() {
  const [items, setItems] = useState<WeakItem[]>([])

  useEffect(() => {
    setItems(getWeakList().sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()))
  }, [])

  const remove = (id: string) => {
    removeFromWeakList(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors text-sm">← 戻る</Link>
      </div>

      <h1 className="text-2xl font-bold text-slate-800 mb-6">苦手リスト</h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-slate-100 text-center">
          <div className="text-4xl mb-3">🎊</div>
          <p className="text-slate-500">苦手な問題はまだありません</p>
          <p className="text-slate-400 text-sm mt-1">間違えた問題がここに追加されます</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => {
            const { label, color } = typeLabels[item.type]
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-start gap-3"
              >
                <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${color}`}>{label}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-700 font-medium text-sm truncate">
                    {item.word ?? item.question ?? item.id}
                  </p>
                  <p className="text-slate-400 text-xs mt-0.5">
                    {new Date(item.addedAt).toLocaleDateString("ja-JP")}
                  </p>
                </div>
                <button
                  onClick={() => remove(item.id)}
                  className="text-slate-300 hover:text-red-400 transition-colors text-lg flex-shrink-0"
                  title="リストから削除"
                >
                  ×
                </button>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
