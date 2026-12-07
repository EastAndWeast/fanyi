import { useRef, useEffect } from 'react'
import { useStore } from '../store'
import type { SubtitleSegment } from '../types'

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function SubtitleList() {
  const subtitles = useStore((s) => s.subtitles)
  const updateSubtitle = useStore((s) => s.updateSubtitle)
  const activeSubtitleId = useStore((s) => s.activeSubtitleId)
  const setActiveSubtitle = useStore((s) => s.setActiveSubtitle)
  const listRef = useRef<HTMLDivElement>(null)

  // 当激活字幕变化时滚动到该字幕
  useEffect(() => {
    if (activeSubtitleId !== null && listRef.current) {
      const el = listRef.current.querySelector(
        `[data-sub-id="${activeSubtitleId}"]`
      )
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [activeSubtitleId])

  const handleEnChange = (id: number, value: string) => {
    updateSubtitle(id, { textEn: value })
  }

  const handleZhChange = (id: number, value: string) => {
    updateSubtitle(id, { textZh: value })
  }

  const handleFocus = (sub: SubtitleSegment) => {
    setActiveSubtitle(sub.id)
  }

  if (subtitles.length === 0) {
    return (
      <div className="text-center text-slate-400 py-8 text-sm">
        暂无字幕
      </div>
    )
  }

  return (
    <div ref={listRef} className="space-y-2.5 max-h-full overflow-y-auto pr-0.5">
      {subtitles.map((sub) => (
        <div
          key={sub.id}
          data-sub-id={sub.id}
          className={`rounded-xl border p-3 transition-all focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50 ${
            activeSubtitleId === sub.id
              ? 'border-blue-500 bg-blue-50/70 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          {/* 时间戳 */}
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => handleFocus(sub)}
              className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-blue-600 font-mono bg-slate-100 hover:bg-blue-50 px-2 py-0.5 rounded-md transition-colors"
              title="点击跳转到该时间点"
            >
              <span>▶</span>
              <span>{formatTime(sub.start)}</span>
              <span className="text-slate-300">→</span>
              <span>{formatTime(sub.end)}</span>
            </button>
            <span className="text-[11px] text-slate-400">#{sub.id + 1}</span>
          </div>

          {/* 英文字幕 */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className="shrink-0 text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
              英
            </span>
            <input
              type="text"
              value={sub.textEn}
              onChange={(e) => handleEnChange(sub.id, e.target.value)}
              onFocus={() => handleFocus(sub)}
              className="w-full rounded-md bg-slate-50/80 focus:bg-white px-2 py-1 text-sm text-slate-800 outline-none placeholder:text-slate-400 transition-colors"
              placeholder="英文字幕"
            />
          </div>

          {/* 中文字幕 */}
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-[10px] font-medium text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
              中
            </span>
            <input
              type="text"
              value={sub.textZh}
              onChange={(e) => handleZhChange(sub.id, e.target.value)}
              onFocus={() => handleFocus(sub)}
              className="w-full rounded-md bg-slate-50/80 focus:bg-white px-2 py-1 text-sm text-amber-700 outline-none placeholder:text-slate-400 transition-colors"
              placeholder="中文字幕"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
