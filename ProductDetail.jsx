import React, { useLayoutEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { baseOf, catalog, money, composition, variant, category } from "./store";
import Preview from "./Preview";
import { Carton } from "./Carton";
import { Buy, Toast, useCart } from "./Cart";

export default function ProductDetail() {
  const { id } = useParams();
  const item = catalog.find((product) => product.id === id);
  const modal = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { openCart, status } = useCart();
  useLayoutEffect(() => {
    const el = modal.current;
    const title = document.title;
    document.title = (item?.name ?? "Product unavailable") + " · Yolkfolk";
    el.showModal();
    return () => {
      el.close();
      document.title = title;
    };
  }, []);
  React.useLayoutEffect(() => { document.title = (item?.name ?? "Product unavailable") + " · Yolkfolk"; }, [item]);
  function leave() {
    if (location.state?.fromShop) navigate(-1);
    else {
      navigate("/#shop", { replace: true });
      requestAnimationFrame(() =>
        document.getElementById("shop")?.scrollIntoView(),
      );
    }
  }
  return (
    <dialog
      ref={modal}
      className="detail"
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
      onClick={(e) => {
        if (e.target === modal.current) leave();
      }}
    >
      <div className="detail-inner">
        <Toast />
        <button
          className="close"
          aria-label="Close product details"
          onClick={leave}
        >
          ×
        </button>
        {item ? (
          <div className="detail-grid">
            <div><Carton product={item} /><Preview product={item}/></div>
            <div>
              <div className="eyebrow">
                <span />
                {category(item)}
              </div>
              <h1 id="detail-title">{baseOf(item).name}</h1>
              <p>{item.description}</p>
              <p className="contents">{composition(item)}</p>
              <div className="sizes" role="group" aria-label="Choose carton size">
                {[6,12,24].map(n=><button key={n} aria-pressed={(item.size??12)===n}
                  onClick={()=>navigate("/eggs/"+variant(item,n).id,{replace:true,state:location.state})}>{n} eggs</button>)}
              </div>
              <h3 className="total">
                {money(item.price/(item.size??12))} / egg <span>{money(item.price)}</span>
              </h3>
              <Buy item={item} />
              <div className="detail-actions">
                <button className="text-link" onClick={leave}>
                  Back to shop
                </button>
                <button className="text-link" onClick={openCart}>
                  View demo cart
                </button>
              </div>
              <span className="sr" role="status">
                {status}
              </span>
            </div>
          </div>
        ) : (
          <>
            <h1 id="detail-title">404 · That carton is unavailable.</h1>
            <button className="text-link" onClick={leave}>
              Back to shop
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
