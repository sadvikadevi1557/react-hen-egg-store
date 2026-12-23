import React from "react";
const green = "#173f2d",
  cream = "#fffbeb";
function Daisy({ x, y, s }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0q-9 34 6 63" fill="none" stroke={green} strokeWidth="4" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse
          key={a}
          cy="-11"
          ry="12"
          rx="7"
          transform={`rotate(${a})`}
          fill={cream}
        />
      ))}
      <circle r="8" fill="#ffb71b" />
    </g>
  );
}
function Hen() {
  return (
    <g
      stroke={green}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M365 354l-9 61 -24 12m24 -12 25 8m38 -75 8 61 30 8m-30 -8 -10 14"
        stroke="#ad5820"
        strokeWidth="10"
        fill="none"
      />
      <path
        fill={green}
        d="M302 323Q193 337 165 271Q159 248 216 260Q129 216 145 190Q159 168 233 215Q166 147 200 130Q248 111 302 247Z"
      />
      <path
        fill="none"
        stroke="#699461"
        strokeWidth="8"
        d="M183 209q44 17 70 58m-43 -112q35 28 52 74m-63 49 37 11"
      />
      <path
        fill="#e54a27"
        d="M418 150C375 112 408 88 429 112C426 61 468 66 464 108C501 67 520 113 482 141L447 158ZM491 179C558 236 475 254 478 201Z"
      />
      <path fill="#ffb319" d="M477 154l62 27 -58 13z" />
      <path
        fill={cream}
        d="M244 303Q222 280 221 231Q235 237 249 250Q235 218 241 196Q263 205 278 230C326 257 362 221 394 159C424 100 493 111 500 169C496 226 546 255 497 331C451 406 301 397 244 303Z"
      />
      <path
        fill="#ecdcb2"
        stroke="none"
        d="M257 313Q341 390 451 348Q489 335 512 295C492 389 335 423 257 313"
      />
      <path
        fill={cream}
        className="wing" d="M288 256C340 248 357 222 407 247C487 301 370 375 308 313Q282 300 314 294Q269 286 306 277Q276 271 288 256Z"
      />
      <path
        fill="none"
        stroke="#b08a51"
        strokeWidth="3"
        d="M398 201q-2 28 17 11q5 35 23 8q11 29 23 2m-10 70 7 8 5 -10"
      />
      <path className="wing" fill="none" stroke="#b08a51" strokeWidth="3" d="M331 277q20 3 34 -10m-25 32q32 -2 46 -21" />
      <g className="hen-eye"><circle cx="468" cy="159" r="9" fill={green} />
      <circle cx="471" cy="156" r="3" stroke="none" fill="white" /></g>
      <ellipse cx="459" cy="184" rx="14" ry="8" stroke="none" fill="#f5af70" />
    </g>
  );
}
export default function Farm({ lift }) {
  return (
    <g>
      <defs>
        <clipPath id="field">
          <path d="M48 359C14 232 118 67 257 49C410 2 589 86 623 242C690 444 531 521 347 518C171 528 72 478 48 359Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#field)">
        <path fill="#fbe6a4" d="M0 0H680V540H0Z" />
        <circle className="sunlight" cx="335" cy="188" r="145" fill="#fff1bb" />
        <circle cx="335" cy="188" r="124" fill="#ffbd19" />
        <g className="drift" fill={cream}>
          <path d="M18 161q18 -32 58 -26q19 -53 71 -19q27 -3 40 22q38 1 42 23ZM489 94q20 -23 45 -21q29 -35 59 3l55 20Z" />
        </g>
        <path fill="#95ae59" d="M0 231Q113 215 321 312Q559 167 680 208V540H0" />
        <path fill="#578244" d="M0 325Q204 236 459 344Q593 250 680 261V540H0" />
        <g
          transform="translate(538 212)"
          stroke={green}
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <path fill="#b7512d" d="M0 30L30 0H71L96 29V74H0Z" />
          <path fill={green} d="M28 0H74L101 31H58Z" />
          <path
            d="M-5 34L28 0L58 32M13 75V40H41V75L13 40M13 75L41 40"
            fill="none"
            stroke={cream}
            strokeWidth="5"
          />
        </g>
        <path d="M0 268Q341 452 680 258V550H0" fill="#b6bf57" />
        <path d="M0 347Q246 275 680 452V555H0" fill="#74973c" />
        <path d="M0 401Q307 460 680 321V540H0" fill="#346437" />
        {Array.from({ length: 42 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${(i * 73) % 635} ${326 + ((i * 29) % 150)})`}
            d="M0 0l-6 -11 10 8 7 -14 -2 17"
            fill="#dae270"
            opacity=".72"
          />
        ))}
      </g>
      <g fill={green}>
        <path d="M174 478Q55 475 14 386Q76 386 116 431Q52 354 86 309Q123 334 137 417Q152 353 175 355Z" />
        <path d="M483 488Q507 390 553 356Q570 393 540 430Q602 346 662 364Q656 402 575 448Q625 429 647 444Q585 494 483 488" />
      </g>
      <g className="meadow">
        <path d="M74 403q-6-42-31-62q24 5 40 32l8-47 12 66M570 415q10-70 52-88l-18 46 35-11-45 49" fill="#799533"/>
      <Daisy x={92} y={388} s={0.92} />
      <Daisy x={56} y={431} s={0.65} />
      <Daisy x={577} y={399} s={1.08} />
      <Daisy x={613} y={422} s={0.7} />
      </g>
      <g className="butterfly">
        <path d="M0 0C-40 -48 -43 9 -15 5Q-23 30 0 5Q20 24 15 3C49 0 24 -43 0 0" fill="#ff9965" stroke="#813b21" strokeWidth="3"/>
        <path d="M0 9V-8l-5-6m5 6 4-9" stroke={green} strokeWidth="3" fill="none"/>
      </g>
      <ellipse cx="338" cy="478" rx="203" ry="38" fill="#1f4628" />
      <path fill="#834319" d="M124 417Q294 343 551 410Q503 552 201 491Z" />
      <g transform={`translate(0 ${-16 * lift})`}>
        <g className="hen-body">
          <g className="curious"><Hen /></g>
        </g>
      </g>
      <g className="chick">
        <path d="M465 440Q441 397 476 383Q481 332 495 362Q529 331 518 370Q566 389 532 440Z" fill="#ffcf40" stroke={green} strokeWidth="4"/>
        <circle cx="487" cy="393" r="5" fill={green}/><circle cx="518" cy="393" r="5" fill={green}/>
        <path d="M491 403l12 10 12-10-12-5Z" fill="#dd621b"/>
      </g>
      <g fill="none" strokeLinecap="round">
        {Array.from({ length: 36 }, (_, i) => {
          const x = 115 + i * 9,
            y = 409 + ((i * 13) % 56);
          return (
            <path
              key={i}
              d={`M${x} ${y}q56 ${i % 2 ? 42 : 20} 117 ${(333 - x) * 0.15}`}
              stroke={
                ["#e69627", "#ffcc50", "#b65e1f", "#ffe08c", "#d4801d"][i % 5]
              }
              strokeWidth={7 + (i % 4)}
            />
          );
        })}
        <path
          className="nest-rays"
          d="M165 371l-31 -16m47 -6 -12 -29m29 17 3 -16"
          stroke="#ffaf09"
          strokeWidth="7"
        />
      </g>
    </g>
  );
}
