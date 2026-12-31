import { useLayoutEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import type { CartonSize } from "../../types";
import {
  catalog,
  describeContents,
  getCategory,
  getSizeVariant,
  getVariety,
} from "../../utils/catalog";
import { money } from "../../utils/format";
import BuyButton from "../common/BuyButton";
import Carton from "../common/Carton";
import Modal, { CloseButton } from "../common/Modal";
import SectionHeading from "../common/SectionHeading";
import SizePicker from "../common/SizePicker";
import Toast from "../common/Toast";
import PreviewButton from "../preview/PreviewButton";

// Shows the product name in the browser tab until the dialog closes.
function useDocumentTitle(title: string) {
  useLayoutEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}

export default function ProductDetail() {
  const { id } = useParams();
  const item = catalog.find((product) => product.id === id);
  const navigate = useNavigate();
  const location = useLocation();
  const { openCart, status } = useCart();
  useDocumentTitle((item?.name ?? "Product unavailable") + " · Yolkfolk");

  function leave() {
    // Going back keeps the scroll position. Visitors who opened the link
    // directly have no shop page to go back to.
    if (location.state?.fromShop) {
      navigate(-1);
      return;
    }
    navigate("/#shop", { replace: true });
    requestAnimationFrame(() =>
      document.getElementById("shop")?.scrollIntoView(),
    );
  }
  function changeSize(size: CartonSize) {
    if (!item) return;
    navigate("/eggs/" + getSizeVariant(item, size).id, {
      replace: true,
      state: location.state,
    });
  }

  return (
    <Modal
      className="detail"
      labelledBy="detail-title"
      onClose={leave}
      closeOnBackdrop
    >
      <div className="detail-inner">
        <Toast />
        <CloseButton label="Close product details" onClick={leave} />
        {item ? (
          <div className="detail-grid">
            <div>
              <Carton product={item} />
              <PreviewButton product={item} />
            </div>
            <div>
              <SectionHeading>{getCategory(item)}</SectionHeading>
              <h1 id="detail-title">{getVariety(item).name}</h1>
              <p>{item.description}</p>
              <p className="contents">{describeContents(item)}</p>
              <SizePicker
                label="Choose carton size"
                value={item.size}
                onChange={changeSize}
              />
              <h3 className="total">
                {money(item.price / item.size)} / egg{" "}
                <span>{money(item.price)}</span>
              </h3>
              <BuyButton item={item} />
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
    </Modal>
  );
}
