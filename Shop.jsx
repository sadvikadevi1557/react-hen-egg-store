import React, {useState, useEffect, useRef} from "react";
import { Link, Routes, Route } from "react-router-dom";
import { assortment, baseOf, catalog, category, composition, money, shells, variant } from "./store";
import QuizButton from "./Quiz";
import { Carton } from "./Carton";
import { capacities, searchProducts } from "./commerce";
import { Buy, Toast } from "./Cart";

const ProductDetail = React.lazy(() => import("./ProductDetail"));
const defaults = {size:"12",query:"",sort:"featured",budget:"",color:"all",group:"all"};
const key = "yolkfolk.favorites.v1";
const pageSize = 8;

function favorites() {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(ids)) return assortment.filter(p=>ids.includes(p.id)).map(p=>p.id);
  } catch { /* Private browsing */ }
  return [];
}

function ProductCard({item, sizes, changeSize, saved, save, compared, compare, limit, onPlan}) {
  const [closed, close] = useState(false);
  const [peek, setPeek] = useState(false);
  const base = baseOf(item);
  const size = item.size ?? 12;
  return <article className="carton-card" onMouseEnter={()=>setPeek(true)} onMouseLeave={()=>setPeek(false)}>
    <div className="pack">
      <button className="unbox" aria-label={(closed?"Open ":"Close ")+base.name+" carton"}
        onClick={()=>{setPeek(false);close(!closed)}}>
        <Carton product={item} open={!closed || peek}/>
        <span>{closed?"Open carton":"See label"}</span>
      </button>
      <button className="heart" aria-label={"Favorite "+base.name} aria-pressed={saved} onClick={save}>
        <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21C8 17 2 13 2 8A5.5 5.5 0 0 1 12 5 5.5 5.5 0 0 1 22 8C22 13 16 17 12 21Z" stroke="currentColor" strokeWidth="2" fill={saved?"currentColor":"none"}/>
        </svg>
      </button>
      <span className="stamp">{category(item)}</span>
    </div>
    <Link className="product-link" to={"/eggs/"+item.id} state={{fromShop:true}}
      aria-label={"View "+base.name+" details"}>
      <h3>{base.name} <span aria-hidden="true">↗</span></h3>
      <small>{composition(item)}</small>
    </Link>
    <div className="sizes" role="group" aria-label={base.name+" carton size"}>
      {capacities.map(n=><button key={n} disabled={!sizes.includes(n)}
        aria-label={base.name+" "+n+" eggs"} aria-pressed={size===n}
        onClick={()=>changeSize(n)}>{n}<span> eggs</span></button>)}
    </div>
    <div className="pricing"><strong>{money(item.price)}</strong><small>{money(item.price/size)} / egg</small></div>
    <Buy item={item}/>
    <div className="extras">
      <label><input type="checkbox" checked={compared} disabled={limit && !compared}
        aria-label={"Compare "+base.name} onChange={compare}/> Compare</label>
      <a href="#subscription" onClick={()=>onPlan?.(item)}>Plan ↗</a>
    </div>
  </article>;
}

function Compare({items, remove, dismiss}) {
  const ref=useRef(null);
  useEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog className="detail comparison" ref={ref} onCancel={dismiss} aria-labelledby="comparison-title">
    <button className="close" onClick={dismiss} aria-label="Close comparison">×</button>
    <Toast/>
    <h2 id="comparison-title">Compare cartons</h2>
    <div className="compare-row">
      {items.map(item=><section key={item.id}>
        <Carton product={item}/>
        <h3>{baseOf(item).name}</h3>
        <strong>{item.size??12} eggs · {money(item.price)}</strong>
        <div>{money(item.price/(item.size??12))} per egg</div>
        <p>{composition(item)}</p>
        <Buy item={item}/>
        <button className="text-link" onClick={()=>remove(item)}>Remove</button>
      </section>)}
    </div>
  </dialog>;
}

export default function Shop({onPlan,onRecipe}) {
  const [filters,setFilters]=useState(defaults);
  const [saved,setSaved]=useState(favorites);
  const [onlySaved,showSaved]=useState(false);
  const [selected,select]=useState([]);
  const [comparing,compare]=useState(false);
  const [choices,choose]=useState({});
  const [page,paginate]=useState(0);
  const [expanded,expand]=useState(false);
  const heading=useRef(null);
  useEffect(()=>{
    try { localStorage.setItem(key,JSON.stringify(saved)); } catch { /* In-memory favorites still work. */ }
  },[saved]);
  function update(field,value) {
    setFilters(f=>({...f,[field]:value}));
    if(field==="size") choose({});
    paginate(0);
  }
  function reset() {
    setFilters(defaults); choose({}); showSaved(false); paginate(0);
  }
  function toggle(list,id) {
    return list.includes(id)?list.filter(n=>n!==id):[...list,id];
  }
  function changePage(n) {
    paginate(n);
    heading.current.focus({preventScroll:true});
    heading.current.scrollIntoView?.({block:"start"});
  }
  const budget=Number(filters.budget)||Infinity;
  const candidates=searchProducts({...filters,size:"all",budget});
  const groups=new Map();
  for (const item of candidates) {
    const base=baseOf(item);
    if(onlySaved && !saved.includes(base.id)) continue;
    if(!groups.has(base)) groups.set(base,[]);
    groups.get(base).push(item.size??12);
  }
  const matches=[];
  for(const [base,sizes] of groups){
    const requested=sizes.includes(choices[base.id]) ? choices[base.id] : Number(filters.size);
    const size=sizes.includes(requested)?requested:filters.size==="all"?sizes[0]:null;
    if(size) matches.push(variant(base,size));
  }
  if(filters.sort==="featured") matches.sort((a,b)=>assortment.indexOf(baseOf(a))-assortment.indexOf(baseOf(b)));
  if(filters.sort==="low") matches.sort((a,b)=>a.price-b.price);
  if(filters.sort==="high") matches.sort((a,b)=>b.price-a.price);
  const pages=Math.ceil(matches.length/pageSize);
  const current=Math.max(0,Math.min(page,pages-1));
  const visible=matches.slice(current*pageSize,(current+1)*pageSize);
  const compared=selected.map(id=>catalog.find(item=>item.id===id));
  function remove(item) {
    if(selected.length===1) compare(false);
    select(toggle(selected,item.id));
  }
  return <section id="shop" aria-labelledby="shop-title">
    <div className="wrap">
      <div className="eyebrow"><span/>The egg shop</div>
      <div className="shop-head">
        <h2 id="shop-title" ref={heading} tabIndex={-1}>Pick your carton.</h2>
        <a className="text-link" href="#flock">Visit the farm ↓</a>
        <QuizButton onRecipe={onRecipe}/>
        <a href="#builder" className="primary">Build your own box <span>↓</span></a>
      </div>
      <div className="shop-tabs">
        {["all","Single color","Signature","Everyday","Seasonal"].map(group=>
          <button key={group} aria-pressed={!onlySaved && filters.group===group} onClick={()=>{
            showSaved(false);update("group",group);
          }}>{group==="all"?"All collections":group}</button>)}
        <button aria-pressed={onlySaved} onClick={()=>{reset();showSaved(!onlySaved)}}>♡ Wishlist ({saved.length})</button>
      </div>
      <div className={"tools collection-tools"+(expanded?" expanded":"")}>
        <label>Search eggs<input type="search" placeholder="Try rainbow, mint or brunch" value={filters.query} onChange={e=>update("query",e.target.value)}/></label>
        <button className="filter-toggle" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?"Hide filters":"Filters & sort"}</button>
        <label>Carton size<select value={filters.size} onChange={e=>update("size",e.target.value)}>
          <option value="all">All sizes</option>
          {capacities.map(n=><option key={n} value={n}>{n} eggs</option>)}
        </select></label>
        <label>Price per carton<select value={filters.budget} onChange={e=>update("budget",e.target.value)}>
          <option value="">Any price</option>
          {[400,600,700,800,1000,1200,1500].map(n=><option value={n} key={n}>Up to {money(n)}</option>)}
        </select></label>
        <label>Sort by<select value={filters.sort} onChange={e=>update("sort",e.target.value)}>
          <option value="featured">Featured</option><option value="low">Price, low to high</option>
          <option value="high">Price, high to low</option><option value="name">Name, A to Z</option>
        </select></label>
      </div>
      <div className={"results collection-results"+(expanded?" expanded":"")}>
        <div className="filters" role="group" aria-label="Filter by shell color">
          {["all",...shells.map(v=>v.id),"mixed"].map((k,i)=>
            <button key={k} aria-pressed={filters.color===k} onClick={()=>update("color",k)}>
              {shells[i-1] && <i style={{background:shells[i-1].shell[1]}}/>}{k==="all"?"All eggs":k}
            </button>)}
        </div>
        <output>{matches.length} of {assortment.length} varieties</output>
        <button className="text-link" onClick={reset}>Reset filters</button>
      </div>
      {selected.length>0 && <div className="compare-bar">
        <button onClick={()=>compare(true)}>Compare ({selected.length}/3) ↗</button>
        <button onClick={()=>select([])}>Clear</button>
      </div>}
      {visible.length ? <div className="cards">
        {visible.map(item=>{
          const base=baseOf(item);
          const existing=compared.find(p=>p.id===item.id);
          return <ProductCard key={base.id} item={item} sizes={groups.get(base)}
            changeSize={size=>{
              choose({...choices,[base.id]:size});
              if(existing) select([...new Set(selected.map(id=>id===existing.id?variant(base,size).id:id))]);
            }}
            saved={saved.includes(base.id)} save={()=>setSaved(toggle(saved,base.id))}
            compared={!!existing} limit={selected.length>=3}
            compare={()=>existing?remove(existing):select([...selected,item.id])} onPlan={onPlan}/>;
        })}
      </div> : <div className="empty">
        <h3>{onlySaved&&!saved.length?"Your wishlist is empty":"No matching cartons"}</h3>
        <p>{onlySaved&&!saved.length?"Tap a heart to save a favorite carton.":"Try another search or reset the filters above."}</p>
      </div>}
      {pages>1 && <div className="pages" role="group" aria-label="Collection pages">
        <button disabled={!current} onClick={()=>changePage(current-1)}>← Prev</button>
        {Array.from({length:pages},(_,n)=><button key={n} aria-current={current===n?"page":undefined}
          onClick={()=>changePage(n)}>{n+1}</button>)}
        <button disabled={current+1>=pages} onClick={()=>changePage(current+1)}>Next →</button>
      </div>}
      {comparing && <Compare items={compared} remove={remove} dismiss={()=>compare(false)}/>}
    </div>
    <React.Suspense fallback={<p role="status">Opening carton…</p>}>
      <Routes>
        <Route path="/" element={null}/>
        <Route path="/eggs/:id" element={<ProductDetail/>}/>
        <Route path="*" element={<ProductDetail/>}/>
      </Routes>
    </React.Suspense>
  </section>;
}
