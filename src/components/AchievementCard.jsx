import { motion } from 'framer-motion'
import {
  CalendarDays, Crown, Flame, Gauge, GraduationCap, Hash, Lock, Plane,
  Quote, Repeat, Rocket, Sparkles, Star, Target, Trophy, Zap, BookOpen,
} from 'lucide-react'

const ICONS = {
  Sparkles, Repeat, Trophy, Gauge, Zap, Rocket, Plane, Crown, Target,
  Flame, CalendarDays, Hash, Quote, BookOpen, GraduationCap, Star,
}

export default function AchievementCard({ achievement, unlocked, index = 0, compact = false }) {
  const Icon = ICONS[achievement.icon] || Sparkles
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.4), duration: 0.35 }}
      className={`card achievement-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${compact ? 'compact' : ''}`}
    >
      <div className="achievement-icon">
        {unlocked ? <Icon size={compact ? 20 : 24} strokeWidth={1.7} /> : <Lock size={compact ? 18 : 22} strokeWidth={1.7} />}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-ink">{achievement.name}</h3>
          {unlocked && <span className="badge badge-success">Unlocked</span>}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">{achievement.description}</p>
        <div className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/70">{achievement.tier}</div>
      </div>
    </motion.div>
  )
}
