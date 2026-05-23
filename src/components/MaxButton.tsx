export default function MaxButton() {
  return (
    <div className="max-wrap group">
      <div className="max-label">Написать в MAX</div>
      <a href="https://max.ru/u/f9LHodD0cOKLOhMvPWCztfpt7K5Urlad_nbFPrnTUqpduNLeliVTernqzV0"
        target="_blank" rel="noopener noreferrer"
        className="max-btn" aria-label="Написать в MAX мессенджере">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="white" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 3C8.82 3 3 8.82 3 16s5.82 13 13 13 13-5.82 13-13S23.18 3 16 3zm5.2 18.5h-2.6l-2.6-4-2.6 4h-2.6l3.9-5.7-3.7-5.3h2.6l2.4 3.7 2.4-3.7h2.6l-3.7 5.3 3.9 5.7z"/>
        </svg>
      </a>
    </div>
  )
}
