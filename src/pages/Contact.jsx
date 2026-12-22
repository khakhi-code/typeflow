import { useState } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Mail, Send } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { supabase } from '../lib/supabase'
import { siteConfig } from '../config/site'

export default function Contact() {
  useSEO({
    title: 'Contact Us — TYPEFLOW',
    description: 'Contact the TYPEFLOW team with questions, feedback, or support requests.',
    canonical: `${siteConfig.url}/contact`,
  })

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', company: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState(null)

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Please enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Please enter a valid email address.'
    if (form.subject.trim().length < 3) next.subject = 'Please enter a subject.'
    if (form.message.trim().length < 10) next.message = 'Please enter a message of at least 10 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus(null)
    if (form.company) return
    if (!validate()) return

    if (!supabase) {
      setStatus({
        type: 'info',
        text: 'Supabase is not configured. Please email us directly at haseeb6050589@gmail.com.',
      })
      return
    }

    setSending(true)
    try {
      const { data, error } = await supabase.functions.invoke('contact-email', {
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        },
      })
      if (error || data?.error) {
        setStatus({
          type: 'error',
          text: `${data?.error || error?.message || 'Email service is not deployed yet.'} You can also email haseeb6050589@gmail.com directly.`,
        })
      } else {
        setStatus({ type: 'success', text: 'Message sent! Thank you for contacting TYPEFLOW.' })
        setForm({ name: '', email: '', subject: '', message: '', company: '' })
      }
    } catch {
      setStatus({
        type: 'error',
        text: 'Could not reach the contact email function. Please email haseeb6050589@gmail.com directly.',
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <section className="card p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <Mail size={20} className="text-gold" />
          <h2 className="text-xl font-bold text-ink">Contact TYPEFLOW</h2>
        </div>
        <p className="mt-2 text-sm text-muted">
          Have a question, bug report, or feedback? Use the form below or email{' '}
          <a href="mailto:haseeb6050589@gmail.com" className="text-gold hover:underline">haseeb6050589@gmail.com</a>.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-company">Company</label>
            <input id="contact-company" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="config-label">Name</label>
              <input id="contact-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
              {errors.name && <p className="mt-1 text-xs text-danger">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="contact-email" className="config-label">Email</label>
              <input id="contact-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
              {errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="config-label">Subject</label>
            <input id="contact-subject" className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Feedback, bug report, or question" />
            {errors.subject && <p className="mt-1 text-xs text-danger">{errors.subject}</p>}
          </div>

          <div>
            <label htmlFor="contact-message" className="config-label">Message</label>
            <textarea id="contact-message" className="textarea min-h-32" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" />
            {errors.message && <p className="mt-1 text-xs text-danger">{errors.message}</p>}
          </div>

          {status && (
            <div className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
              status.type === 'error'
                ? 'border-danger/30 bg-danger/10 text-danger'
                : status.type === 'success'
                  ? 'border-success/30 bg-success/10 text-success'
                  : 'border-gold/30 bg-gold/10 text-ink'
            }`}>
              {status.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
              <span>{status.text}</span>
            </div>
          )}

          <button type="submit" disabled={sending} className="btn btn-primary">
            {sending ? <><Loader2 size={15} className="animate-spin" /> Sending…</> : <><Send size={15} /> Send Message</>}
          </button>
        </form>
      </section>
    </div>
  )
}
