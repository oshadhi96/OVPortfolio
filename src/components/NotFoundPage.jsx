import { motion } from "motion/react";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden">

      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-violet-900/10 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 max-w-xl w-full text-center"
      >
        <motion.p
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-[120px] md:text-[160px] font-serif font-bold leading-none text-white/5 select-none"
        >
          404
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="-mt-8 md:-mt-12"
        >
          <h1 className="text-3xl md:text-4xl font-serif text-white mb-6 leading-tight">
            You found the one page<br className="hidden sm:block" /> I didn't design.
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed max-w-md mx-auto">
            Everything else is much nicer, I promise. Let's get you back to the good stuff.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
