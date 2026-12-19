/**
 * Tiny table friends, one per page — purely decorative, hidden from screen readers.
 *
 *  cat     (auth)    wanders in, sits, licks a paw, naps, then leaves — 45s loop
 *  waiter  (groups)  brings the tab, gives a little bow, heads off — 28s loop
 *  bird    (group)   lands, hops, pecks, flies away — 18s loop
 *
 * They live in the page gutters on wide screens only (see mascots.css).
 */

function Cat() {
  return (
    <svg
      className="mascot mascot-cat mascot-auth"
      viewBox="0 0 150 122"
      aria-hidden="true"
      focusable="false"
    >
      <g className="cat-all">
        <g className="cat-tail">
          <path className="cat-tail-out" d="M38 86 C16 86 10 66 24 58" />
          <path className="cat-tail-in" d="M38 86 C16 86 10 66 24 58" />
        </g>

        <g className="cat-walk">
          <g className="cat-body">
            <ellipse className="cat-fur" cx="64" cy="84" rx="30" ry="22" />
            <ellipse className="cat-patch" cx="52" cy="88" rx="16" ry="13" />
            <rect className="cat-fur" x="76" y="84" width="10" height="24" rx="5" />
            <ellipse className="cat-fur" cx="81" cy="108" rx="8" ry="4" />
          </g>

          <g className="cat-head">
            <path className="cat-ear" d="M84 36 L82 18 L98 30 Z" />
            <path className="cat-ear" d="M104 30 L116 18 L118 36 Z" />
            <circle className="cat-fur" cx="98" cy="48" r="19" />
            <circle className="cat-eye" cx="91" cy="46" r="2.4" />
            <circle className="cat-eye" cx="105" cy="46" r="2.4" />
            <path className="cat-nose" d="M96 53 h4 l-2 3 z" />
            <path className="cat-mouth" d="M98 56 q-3 4 -7 3 M98 56 q3 4 7 3" />
            <path
              className="cat-whisker"
              d="M80 50 h-9 M81 54 h-10 M113 50 h9 M113 54 h10"
            />
          </g>

          <g className="cat-lick">
            <rect className="cat-fur" x="86" y="84" width="10" height="24" rx="5" />
            <ellipse className="cat-fur" cx="91" cy="108" rx="8" ry="4" />
          </g>
        </g>

        <g className="cat-zzz">
          <text x="118" y="40">z</text>
          <text x="128" y="27">z</text>
          <text x="137" y="15">z</text>
        </g>
      </g>
    </svg>
  );
}

function Waiter() {
  return (
    <svg
      className="mascot mascot-waiter mascot-groups"
      viewBox="0 0 170 162"
      aria-hidden="true"
      focusable="false"
    >
      <g className="waiter-all">
        <g className="waiter-tray">
          <rect className="waiter-receipt" x="120" y="40" width="26" height="32" rx="2" />
          <path
            className="waiter-receipt-lines"
            d="M125 47 h16 M125 53 h16 M125 59 h10"
          />
          <ellipse className="waiter-tray-plate" cx="133" cy="76" rx="28" ry="7" />
          <path className="waiter-arm" d="M86 78 Q104 68 118 74" />
          <circle className="waiter-hand" cx="118" cy="74" r="3.6" />
        </g>

        <g className="waiter-body">
          <path className="waiter-jacket" d="M54 66 Q70 58 86 66 L90 118 L50 118 Z" />
          <path className="waiter-apron" d="M64 82 L80 82 L78 118 L66 118 Z" />
          <rect className="waiter-leg" x="58" y="116" width="10" height="32" rx="4" />
          <rect className="waiter-leg" x="72" y="116" width="10" height="32" rx="4" />
          <ellipse className="waiter-shoe" cx="62" cy="149" rx="9" ry="4" />
          <ellipse className="waiter-shoe" cx="78" cy="149" rx="9" ry="4" />
          <path className="waiter-bow" d="M66 62 L70 66 L66 70 Z" />
          <path className="waiter-bow" d="M74 62 L70 66 L74 70 Z" />
        </g>

        <g className="waiter-head">
          <circle className="waiter-skin" cx="70" cy="42" r="18" />
          <path
            className="waiter-hair"
            d="M52 39 q3 -21 19 -19 q17 2 15 19 q-6 -9 -18 -9 q-11 0 -16 9 Z"
          />
          <circle className="waiter-eye" cx="64" cy="43" r="1.9" />
          <circle className="waiter-eye" cx="77" cy="43" r="1.9" />
          <path className="waiter-smile" d="M66 50 q4 3 8 0" />
        </g>
      </g>
    </svg>
  );
}

function Bird() {
  return (
    <svg
      className="mascot mascot-bird mascot-group"
      viewBox="0 0 120 92"
      aria-hidden="true"
      focusable="false"
    >
      <g className="bird-all">
        <path className="bird-leg" d="M56 64 L54 80 M63 64 L65 80" />
        <path className="bird-tail" d="M38 54 L18 46 L36 62 Z" />
        <ellipse className="bird-body" cx="56" cy="52" rx="22" ry="17" />
        <ellipse className="bird-belly" cx="61" cy="58" rx="12" ry="9" />
        <path className="bird-wing" d="M50 44 Q64 38 74 50 Q62 60 50 54 Z" />

        <g className="bird-head">
          <circle className="bird-head-ball" cx="79" cy="37" r="13" />
          <path className="bird-beak" d="M91 37 L102 40 L91 44 Z" />
          <circle className="bird-eye" cx="83" cy="34" r="2" />
        </g>
      </g>
    </svg>
  );
}

export function Mascot({ variant = 'cat' }) {
  if (variant === 'waiter') return <Waiter />;
  if (variant === 'bird') return <Bird />;
  return <Cat />;
}
