import { useRef, useState } from 'react'
import { useStore, isMediaFile } from '../store'
import { getFFmpegMode } from '../lib/ffmpeg'
import ApiKeySettings from './ApiKeySettings'
import { API_PRESETS, type SourceLanguage } from '../types'

const SOURCE_LANGUAGE_OPTIONS: { value: SourceLanguage; label: string }[] = [
  { value: 'en', label: '英文（推荐）' },
  { value: 'auto', label: '自动检测' },
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日语' },
  { value: 'ko', label: '韩语' },
]

export default function UploadZone() {
  const setVideo = useStore((s) => s.setVideo)
  const setStep = useStore((s) => s.setStep)
  const apiConfig = useStore((s) => s.apiConfig)
  const sourceLanguage = useStore((s) => s.settings.sourceLanguage)
  const updateSettings = useStore((s) => s.updateSettings)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  // 默认收起：内置免费翻译开箱即用，无需引导用户展开配置
  const [showApiSettings, setShowApiSettings] = useState(false)

  const ffmpegMode = getFFmpegMode()
  const hasApiKey = Boolean(apiConfig.apiKey.trim())

  const handleFile = (file: File) => {
    // 统一用 isMediaFile 判定（MIME 缺失时靠扩展名兜底，如 AC3）
    if (!isMediaFile(file)) {
      alert('请上传视频或音频文件')
      return
    }
    setVideo(file)
    setStep('processing')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-4">
      <div className="w-full max-w-2xl mx-auto py-3 sm:py-6 space-y-4 sm:space-y-5">
        {/* 视频原语言选择（锁定英文可避免歌曲/背景音被误识别成韩文或乱码） */}
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 shadow-sm">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-800">视频原语言</span>
            <span className="text-slate-400 ml-1.5">默认英文，非英语视频请切换</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SOURCE_LANGUAGE_OPTIONS.map((opt) => {
              const active = (sourceLanguage || 'en') === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateSettings({ sourceLanguage: opt.value })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* 上传区域 */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative rounded-2xl border-2 border-dashed p-7 sm:p-12 cursor-pointer transition-all shadow-sm ${
            isDragging
              ? 'border-blue-500 bg-blue-50 scale-[1.01]'
              : 'border-slate-300 hover:border-blue-400 bg-white hover:bg-blue-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,audio/*,.ac3,.eac3,.aac,.m4a,.mp3,.wav,.flac,.ogg,.opus"
            onChange={handleChange}
            className="hidden"
          />

          <div className="text-center space-y-3 sm:space-y-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl bg-blue-600/10 flex items-center justify-center">
              <svg
                className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <div>
              <p className="text-base sm:text-lg font-semibold text-slate-800">
                <span className="hidden sm:inline">拖拽视频或音频到此处，或点击选择</span>
                <span className="sm:hidden">选择要翻译的视频或音频</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                支持 MP4、WebM、MOV，以及 MP3、WAV、M4A、AC3 等
              </p>
            </div>
            <div>
              <span className="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 text-sm font-medium shadow-sm transition-colors">
                选择文件
              </span>
            </div>
          </div>
        </div>

        {/* 翻译 API 配置（默认折叠，开箱即用） */}
        <div
          className={`rounded-xl border overflow-hidden shadow-sm ${
            hasApiKey
              ? 'border-green-200 bg-green-50/70'
              : 'border-slate-200 bg-white'
          }`}
        >
          <button
            type="button"
            onClick={() => setShowApiSettings((value) => !value)}
            aria-expanded={showApiSettings}
            aria-controls="upload-api-settings"
            className="w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    hasApiKey ? 'bg-green-500' : 'bg-blue-500'
                  }`}
                />
                <p
                  className={`text-sm font-semibold ${
                    hasApiKey ? 'text-green-700' : 'text-slate-800'
                  }`}
                >
                  翻译引擎：{hasApiKey ? '已配置自定义 API' : '内置免费翻译（开箱即用）'}
                </p>
              </div>
              <p className="text-xs text-slate-500 mt-1 ml-4 truncate">
                {hasApiKey
                  ? `${API_PRESETS[apiConfig.provider].label} · ${apiConfig.model}`
                  : '每日有限额，额度用完后可展开配置自己的 API Key'}
              </p>
            </div>
            <span className="shrink-0 text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              {showApiSettings ? '收起' : hasApiKey ? '修改' : '配置 Key'}
            </span>
          </button>

          {showApiSettings && (
            <div
              id="upload-api-settings"
              className="border-t border-slate-200 p-4 bg-white"
            >
              <ApiKeySettings compact />
            </div>
          )}
        </div>

        {/* 单线程兼容模式提示（手机 / 微信 / 国产浏览器等无法跨域隔离时） */}
        {ffmpegMode === 'single-thread' && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-3 text-xs text-sky-700 leading-relaxed">
            <span className="font-semibold">单线程兼容模式：</span>
            当前浏览器不支持多线程加速（手机浏览器常见），音频提取与识别仍可正常使用；视频较长时建议用电脑 Chrome/Edge 打开。
          </div>
        )}

        {/* 功能说明 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              icon: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v3',
              title: '自动识别',
              desc: 'AI 自动提取英文字幕',
            },
            {
              icon: 'M3 5h12 M9 3v2 M14 17h-4l4-7 M5 21l4-7',
              title: 'AI 翻译',
              desc: '自动翻译为中文',
            },
            {
              icon: 'M12 2v20 M2 5h20 M2 12h20 M2 19h20',
              title: '自定义样式',
              desc: '颜色、位置、字号',
            },
          ].map((f, i) => (
            <div
              key={i}
              className="rounded-xl bg-white border border-slate-200 p-4"
            >
              <svg
                className="w-5 h-5 text-blue-600 mb-2"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={f.icon} />
              </svg>
              <p className="text-sm font-medium text-slate-700">{f.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
