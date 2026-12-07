import { useStore } from '../store'

export default function Header() {
  const step = useStore((s) => s.step)
  const reset = useStore((s) => s.reset)

  const steps = [
    { key: 'upload', label: '上传' },
    { key: 'processing', label: '处理' },
    { key: 'editor', label: '编辑' },
    { key: 'export', label: '导出' },
  ]

  const currentIndex = steps.findIndex((s) => s.key === step)

  return (
    <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-600/10 flex items-center justify-center shrink-0">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M7 15h3M14 15h3M7 11h10" />
            </svg>
          </div>
          <span className="font-semibold text-slate-800 text-sm sm:text-base whitespace-nowrap">
            视频字幕翻译器
          </span>
        </div>

        {/* 步骤指示器 */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center shrink-0">
              <div
                className={`flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  i === currentIndex
                    ? 'bg-blue-600 text-white shadow-sm'
                    : i < currentIndex
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-slate-400'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${
                    i === currentIndex
                      ? 'bg-white/20 text-white'
                      : i < currentIndex
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {i < currentIndex ? '✓' : i + 1}
                </span>
                <span className="hidden sm:inline whitespace-nowrap">{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`w-2 sm:w-5 h-px mx-0.5 ${i < currentIndex ? 'bg-blue-400' : 'bg-slate-200'}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* 重置按钮 */}
        {step !== 'upload' ? (
          <button
            onClick={reset}
            className="shrink-0 whitespace-nowrap text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            重新开始
          </button>
        ) : (
          <div className="w-2 hidden sm:block" />
        )}
      </div>
    </header>
  )
}
