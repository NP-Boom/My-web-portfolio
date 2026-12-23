import React from 'react';
import { ArrowRight, Mail, FileDown, CheckCircle2, Sparkles, FolderOpen } from 'lucide-react';
import { RESUME_DATA } from '../data/portfolioData';
import { HeroParticles } from './HeroParticles';
import { HeroAurora } from './HeroAurora';

interface HeroProps {
  onContactClick: () => void;
  lang: 'th' | 'en';
}

export const Hero: React.FC<HeroProps> = ({ onContactClick, lang }) => {
  return (
    <section id="home" className="relative pt-24 pb-12 md:pt-28 md:pb-16 overflow-hidden">
      {/* Hero Atmosphere & Directional Contrast Scrims over Global Manhattan Skyline */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Soft ambient horizon glow */}
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[360px] bg-blue-500/12 blur-[130px] rounded-full" />

        {/* Directional scrims keeping left typography crisp while showcasing the sharp Manhattan skyline */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060b14] via-transparent to-[#040914]/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040914]/78 via-[#040914]/32 to-transparent" />

        {/* Subtle flowing Aurora light-wave ribbons across the twilight sky */}
        <HeroAurora />

        {/* Subtle animated studio particle layer */}
        <HeroParticles />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left Column: Hero Text */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Greeting badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#060b14]/65 backdrop-blur-sm border border-blue-400/30 text-blue-300 text-xs font-semibold tracking-wide mb-3 shadow-md shadow-black/30">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>{lang === 'th' ? 'สวัสดีครับ ยินดีต้อนรับ' : "Hello, I'm"}</span>
            </div>

            {/* Name & Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-[50px] xl:text-[58px] font-extrabold text-white tracking-tight leading-[1.15] mb-2 drop-shadow-[0_4px_20px_rgba(2,6,23,0.9)]">
              {RESUME_DATA.nameEn} (Boom)
            </h1>
            <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-300 via-cyan-200 to-indigo-200 bg-clip-text text-transparent mb-7 drop-shadow-[0_2px_16px_rgba(2,6,23,0.85)]">
              {lang === 'th' ? 'นักออกแบบกราฟิก' : 'Graphic Designer'}
            </h2>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 active:scale-95 transition-all"
              >
                <span>{lang === 'th' ? 'ดูผลงานออกแบบ' : 'View My Work'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                onClick={onContactClick}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-slate-100 hover:text-white bg-[#070f1f]/70 hover:bg-[#0b162c]/85 backdrop-blur-sm border border-white/20 active:scale-95 transition-all shadow-md shadow-black/30"
              >
                <Mail className="w-4 h-4 text-blue-400" />
                <span>{lang === 'th' ? 'ติดต่อจ้างงาน' : 'Contact Me'}</span>
              </button>

              <a
                href={RESUME_DATA.pdfResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm text-slate-200 hover:text-white bg-[#070f1f]/70 hover:bg-[#0b162c]/85 backdrop-blur-sm border border-white/20 active:scale-95 transition-all shadow-md shadow-black/30"
              >
                <FileDown className="w-4 h-4 text-cyan-400" />
                <span>{lang === 'th' ? 'Resume PDF' : 'Download CV'}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Frameless Dicut Hero Portrait layered on Background */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end relative lg:-mb-16">
            <div className="relative w-full max-w-[430px] sm:max-w-[500px] lg:max-w-none lg:w-[570px] xl:w-[650px] lg:-ml-12 lg:-mr-6 xl:-ml-14 xl:-mr-10 lg:-mt-6 flex flex-col items-center">
              {/* Subtle soft radial backlight behind cutout silhouette (no box/frame) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[10%] left-1/2 -translate-x-1/2 w-[78%] h-[70%] rounded-full bg-gradient-to-tr from-blue-600/25 via-indigo-500/15 to-amber-400/15 blur-3xl"
              />

              {/* Dicut portrait directly on background with smooth bottom transparency fade */}
              <div className="relative w-full pb-2 lg:pb-6">
                <img
                  src={RESUME_DATA.avatar}
                  alt={RESUME_DATA.nameEn}
                  className="relative z-10 w-full h-auto block object-contain select-none drop-shadow-[0_18px_40px_rgba(2,6,23,0.75)]"
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 64%, rgba(0,0,0,0.5) 81%, rgba(0,0,0,0) 97%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 64%, rgba(0,0,0,0.5) 81%, rgba(0,0,0,0) 97%)',
                  }}
                />

                {/* Existing overlay texts & badges anchored cleanly in the lower fade zone */}
                <div className="relative z-20 -mt-24 sm:-mt-28 lg:-mt-32 px-2 sm:px-6 lg:px-8 space-y-2.5">
                  {/* Name, role & availability */}
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="font-bold text-base sm:text-lg text-white drop-shadow-[0_2px_10px_rgba(2,6,23,0.95)]">
                        {RESUME_DATA.name}
                      </p>
                      <p className="text-cyan-300 font-semibold text-xs sm:text-sm drop-shadow-[0_2px_8px_rgba(2,6,23,0.95)]">
                        บูม · Graphic Designer
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 bg-blue-600/85 backdrop-blur-md px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-white border border-white/20 shadow-lg shadow-blue-950/50">
                      <span>Freelance & Full-time</span>
                    </div>
                  </div>

                  {/* Feature badge + Ps / Ai pills arranged without overlap */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-0.5">
                    <div className="bg-[#091224]/88 backdrop-blur-md border border-white/15 rounded-xl px-3.5 py-2.5 shadow-xl flex items-center gap-2.5 flex-1">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-300 font-medium leading-tight">
                          ผลงานคุณภาพระดับมืออาชีพ
                        </p>
                        <p className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                          Creative & Commercial
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center text-xs shrink-0">
                      <div className="py-2 px-3 rounded-xl bg-[#071124]/88 backdrop-blur-md border border-blue-500/35 flex items-center justify-center gap-1.5 shadow-lg">
                        <span className="font-extrabold text-blue-400 font-mono text-sm">Ps</span>
                        <span className="text-slate-200 font-medium">Photoshop</span>
                      </div>
                      <div className="py-2 px-3 rounded-xl bg-[#181108]/88 backdrop-blur-md border border-amber-500/35 flex items-center justify-center gap-1.5 shadow-lg">
                        <span className="font-extrabold text-amber-400 font-mono text-sm">Ai</span>
                        <span className="text-slate-200 font-medium">Illustrator</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
