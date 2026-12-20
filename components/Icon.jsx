/* Ícones no estilo Streamline (traço 1.5, cantos arredondados), inline. */
const paths = {
  logo: <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 9 3.5 4.5a1 1 0 0 1 1.4-1.2L9 5.6M19 9l1.5-4.5a1 1 0 0 0-1.4-1.2L15 5.6" /><path d="M5 9c0-2.5 3-4 7-4s7 1.5 7 4v5c0 3.9-3.1 7-7 7s-7-3.1-7-7z" /><path d="M9 12.5h.01M15 12.5h.01" /><path d="M10 16.5c1.2 1 2.8 1 4 0" /></g>,
  user: <g fill="currentColor"><circle cx="12" cy="7" r="4" /><path d="M4 21a8 5 0 0 1 16 0 1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /></g>,
  paw: <g fill="currentColor"><ellipse cx="5" cy="11" rx="2.2" ry="2.8" /><ellipse cx="9.5" cy="6" rx="2.2" ry="2.9" /><ellipse cx="14.5" cy="6" rx="2.2" ry="2.9" /><ellipse cx="19" cy="11" rx="2.2" ry="2.8" /><path d="M12 11c-3 0-6 3.4-6 6 0 2 1.7 3 3.3 3 1 0 1.8-.5 2.7-.5s1.7.5 2.7.5c1.6 0 3.3-1 3.3-3 0-2.6-3-6-6-6z" /></g>,
  phone: <path fill="currentColor" d="M6.6 2.5 4.9 3.3C3.6 4 3 5.6 3.5 7.1 5.5 13.5 10.5 18.5 16.9 20.5c1.5.5 3.1-.1 3.8-1.4l.8-1.7a1.5 1.5 0 0 0-.6-1.9l-3-1.8a1.5 1.5 0 0 0-1.9.3l-1 1.1a12 12 0 0 1-4.8-4.8l1.1-1a1.5 1.5 0 0 0 .3-1.9L8.5 3.1a1.5 1.5 0 0 0-1.9-.6z" />,
  calendar: <g fill="currentColor"><path d="M7 1.5a1 1 0 0 1 1 1V4h8V2.5a1 1 0 1 1 2 0V4h1.5A2.5 2.5 0 0 1 22 6.5V8H2V6.5A2.5 2.5 0 0 1 4.5 4H6V2.5a1 1 0 0 1 1-1z" /><path d="M2 10h20v9.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 19.5z" /></g>,
  clock: <path fill="currentColor" fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5a1 1 0 1 0-2 0v5c0 .3.1.5.3.7l3 3a1 1 0 0 0 1.4-1.4L13 11.6z" />,
  chevron: <path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  close: <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  morning: <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 15a5.5 5.5 0 0 1 11 0z" fill="currentColor" fillOpacity=".35" /><path d="M12 4V2M4.2 7.2 2.8 5.8M19.8 7.2l1.4-1.4M2 15H1M23 15h-1M4 18.5h16M7 21.5h10" /></g>,
  afternoon: <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8.5" r="3" fill="none" /><path d="M9 2v1M3 8.5H2M4.8 4.3l.7.7M13.2 4.3l-.7.7" fill="none" /><path d="M8 20a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17.5 20z" fill="currentColor" fillOpacity=".55" /></g>,
  night: <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11z" fill="currentColor" strokeWidth="1" /><path d="M18 2v4M16 4h4" fill="none" strokeWidth="1.5" /></g>,
};

export default function Icon({ name, className = "" }) {
  return (
    <svg className={`icon ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
