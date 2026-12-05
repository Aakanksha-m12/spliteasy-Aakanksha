function Svg({ size = 18, children, ...rest }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function Logo({ size = 18 }) {
  return (
    <Svg size={size} strokeWidth="2.2">
      <path d="M4 8h12l-3-3" />
      <path d="M20 16H8l3 3" />
    </Svg>
  );
}

export function Moon({ size = 18 }) {
  return (
    <Svg size={size} strokeWidth="1.8">
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </Svg>
  );
}

export function Sun({ size = 18 }) {
  return (
    <Svg size={size} strokeWidth="1.8">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
    </Svg>
  );
}

export function Plus({ size = 14 }) {
  return (
    <Svg size={size} strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function Trash({ size = 15 }) {
  return (
    <Svg size={size}>
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="M6.5 7l1 13h9l1-13" />
    </Svg>
  );
}

export function Lock({ size = 12 }) {
  return (
    <Svg size={size} strokeWidth="1.8">
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </Svg>
  );
}

export function Check({ size = 9 }) {
  return (
    <Svg size={size} strokeWidth="2.6">
      <path d="M4.5 12.5 9 17l10.5-11" />
    </Svg>
  );
}

const GLYPHS = {
  food: (
    <>
      <path d="M8 3v6a2 2 0 0 0 4 0V3" />
      <path d="M10 9v12" />
      <path d="M17 3c1.6 1.2 2 2.8 2 4.6 0 1.6-.7 2.7-2 3.4V21" />
    </>
  ),
  cup: (
    <>
      <path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z" />
      <path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 4.5c0-1 .9-1.4.9-2.3M12 4.5c0-1 .9-1.4.9-2.3" />
    </>
  ),
  cart: (
    <>
      <circle cx="9.5" cy="20" r="1.3" />
      <circle cx="17.5" cy="20" r="1.3" />
      <path d="M3 4h2l2.4 10.5h10.4L20 7H6" />
    </>
  ),
  bulb: (
    <>
      <path d="M9.5 18h5" />
      <path d="M10.5 21h3" />
      <path d="M12 3a6 6 0 0 0-3.4 10.9c.6.4 1 1.1 1 1.9h4.8c0-.8.4-1.5 1-1.9A6 6 0 0 0 12 3Z" />
    </>
  ),
  car: (
    <>
      <rect x="4" y="10" width="16" height="7" rx="2" />
      <path d="M7 10l1.6-3h6.8L17 10" />
      <circle cx="7.5" cy="17.5" r="1.5" />
      <circle cx="16.5" cy="17.5" r="1.5" />
    </>
  ),
  shirt: (
    <path d="M8.5 4 4.5 6l1.8 3.6 1.7-.9V20h8V8.7l1.7.9L19.5 6l-4-2a3.5 3.5 0 0 1-7 0Z" />
  ),
  bowl: (
    <>
      <path d="M4 11h16a8 8 0 0 1-16 0Z" />
      <path d="M8 7c0-1.2 1-1.6 1-2.8M12 7c0-1.2 1-1.6 1-2.8M16 7c0-1.2 1-1.6 1-2.8" />
    </>
  ),
  pizza: (
    <>
      <path d="M3.5 6.5c5.6-2.8 11.4-2.8 17 0L12 21 3.5 6.5Z" />
      <circle cx="9" cy="10" r="1" />
      <circle cx="14.5" cy="11" r="1" />
      <circle cx="11" cy="15.5" r="1" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21V3Z" />
      <path d="M9.5 8h5M9.5 12h5" />
    </>
  ),
};

export function Glyph({ name = 'receipt', size = 16 }) {
  return <Svg size={size}>{GLYPHS[name] ?? GLYPHS.receipt}</Svg>;
}
