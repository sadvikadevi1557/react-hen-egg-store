import React from "react";
import { cream, green } from "./colors";

export default function Hen() {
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
        className="wing"
        d="M288 256C340 248 357 222 407 247C487 301 370 375 308 313Q282 300 314 294Q269 286 306 277Q276 271 288 256Z"
      />
      <path
        fill="none"
        stroke="#b08a51"
        strokeWidth="3"
        d="M398 201q-2 28 17 11q5 35 23 8q11 29 23 2m-10 70 7 8 5 -10"
      />
      <path
        className="wing"
        fill="none"
        stroke="#b08a51"
        strokeWidth="3"
        d="M331 277q20 3 34 -10m-25 32q32 -2 46 -21"
      />
      <g className="hen-eye">
        <circle cx="468" cy="159" r="9" fill={green} />
        <circle cx="471" cy="156" r="3" stroke="none" fill="white" />
      </g>
      <ellipse cx="459" cy="184" rx="14" ry="8" stroke="none" fill="#f5af70" />
    </g>
  );
}
