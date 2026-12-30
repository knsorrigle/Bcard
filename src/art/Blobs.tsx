/** Paint blobs behind the card. */
export const Blobs = () => (
  <>
    <svg className="blob b1" viewBox="0 0 500 500" aria-hidden="true">
      <path
        id="bA"
        d="M0 0H440C480 60 400 90 350 100S300 170 360 210 340 290 270 250 180 220 150 290 160 440 90 450 60 330 0 340Z"
        fill="#FF2D6F"
        className="o"
      />
    </svg>
    <svg className="blob b2" viewBox="0 0 600 500" aria-hidden="true">
      <path
        d="M600 500H60C20 440 110 420 170 410S230 320 170 280 210 200 280 240 380 270 400 190 380 60 460 50 500 170 600 150Z"
        fill="#35D6FF"
        className="o"
      />
      <path d="M600 500H200C300 470 330 400 400 380S480 250 600 240Z" fill="url(#pd)" opacity=".5" />
    </svg>
  </>
)
