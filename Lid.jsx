import React from "react";
import {wraps,stamps} from "./studio";
export function Lid({design}){
  return <div className="box-lid" style={{"--wrap":wraps[design.wrap][1]}}>
    <div><strong>{design.label.trim()||"Yolkfolk"}</strong>
    {design.message.trim()&&<span>{design.message}</span>}
    <small>YOLKFOLK · {design.slots.length} HEN EGGS</small></div>
    <b aria-label={stamps[design.sticker]}>{["☀","♥","✿","★"][design.sticker]}</b>
  </div>;
}

