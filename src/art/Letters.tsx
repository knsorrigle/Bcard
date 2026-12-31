/** The wordmark: one symbol per letter, the ring that spins inside the O, and the whole word. */
export const Letters = () => (
  <>
    <g id="lR">
      <path
        className="L"
        d="M8 8H122Q197 8 197 104Q197 168 150 192L198 332H126L90 214H76V332H8ZM76 74V146H108Q128 146 128 110Q128 74 108 74Z"
      />
    </g>
    <g id="lH">
      <path className="L" d="M8 8H68V84A34 34 0 0 0 137 84V8H197V332H137V256A34 34 0 0 0 68 256V332H8Z" />
    </g>
    <g id="lI">
      <path className="L" d="M8 8H82V332H8Z" />
    </g>
    <g id="lT">
      <path className="L" d="M8 8H192V92H137V332H63V92H8Z" />
    </g>
    <g id="lO">
      <ellipse cx="115" cy="170" rx="115" ry="170" fill="currentColor" />
    </g>
    <g id="ringO">
      <g transform="translate(115 170)">
        <g transform="scale(.72 1)" fill="none">
          <g className="spin" style={{ '--t': '9s' }}>
            <circle r="104" stroke="var(--pop)" strokeWidth="12" strokeDasharray="250 26 90 22 240 26" />
          </g>
          <g className="spin" style={{ '--t': '6s' }}>
            <circle r="86" stroke="#FF2D6F" strokeWidth="9" strokeDasharray="120 18 200 20 160 23" />
          </g>
          <g className="spin" style={{ '--t': '4s' }}>
            <circle r="71" stroke="#fff" strokeWidth="6" strokeDasharray="60 14 160 16 170 26" />
          </g>
        </g>
      </g>
    </g>
    <g id="word">
      <use href="#lR" />
      <use href="#lO" x="218" />
      <use href="#lH" x="461" />
      <use href="#lI" x="679" />
      <use href="#lT" x="782" />
      <use href="#lH" x="995" />
    </g>
  </>
)
