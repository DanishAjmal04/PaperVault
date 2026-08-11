import { useNavigate } from 'react-router-dom'

export default function Placeholder({ title, icon, color = 'var(--accent)', desc }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16, textAlign: 'center' }}>
      <div style={{ fontSize: 48 }}>{icon}</div>
      <h2 style={{ fontSize: 22, fontWeight: 600, color }}>{title}</h2>
      <p style={{ fontSize: 14, color: 'var(--muted)', maxWidth: 360, lineHeight: 1.6 }}>{desc}</p>
      <div style={{ display: 'inline-block', background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 8, padding: '8px 20px', fontSize: 13, color: 'var(--muted)' }}>
        🚧 Coming Soon — In Development
      </div>
    </div>
  )
}
