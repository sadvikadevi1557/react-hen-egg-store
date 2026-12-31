import { useLayoutEffect, useRef, useState } from "react";
import { useCart } from "../../context/CartContext";
import type { CartLine as Line } from "../../types";
import type { CheckoutDetails } from "../../utils/checkout";
import { money } from "../../utils/format";
import Modal, { CloseButton } from "../common/Modal";
import Toast from "../common/Toast";
import CartLine from "./CartLine";
import CheckoutForm from "./CheckoutForm";

type StepId = "cart" | "details" | "review" | "done";

const steps: { id: StepId; label: string; title: string }[] = [
  { id: "cart", label: "Cart", title: "Demo cart" },
  { id: "details", label: "Pickup", title: "Demo checkout" },
  { id: "review", label: "Review", title: "Review order" },
  { id: "done", label: "Done", title: "Demo complete" },
];
const emptyDetails: CheckoutDetails = { name: "", email: "", slot: "" };

function CheckoutSteps({ current }: { current: StepId }) {
  return (
    <ol aria-label="Checkout progress" className="checkout-steps">
      {steps.map(({ id, label }) => (
        <li key={id} aria-current={id === current ? "step" : undefined}>
          {label}
        </li>
      ))}
    </ol>
  );
}

interface OrderReviewProps {
  details: CheckoutDetails;
  onFinish: () => void;
  onEdit: () => void;
}

function OrderReview({ details, onFinish, onEdit }: OrderReviewProps) {
  return (
    <>
      <div className="receipt">
        <h3>Farm stand pickup</h3>
        {details.name}
        <br />
        {details.email}
        <br />
        {details.slot}
      </div>
      <button className="primary" onClick={onFinish}>
        Finish demo
      </button>
      <button className="back" onClick={onEdit}>
        Edit pickup details
      </button>
    </>
  );
}

export default function CartDialog({ onClose }: { onClose: () => void }) {
  const { lines, count, cents, eggs, status, dispatch } = useCart();
  const [step, setStep] = useState<StepId>("cart");
  const [removedLine, setRemovedLine] = useState<Line | null>(null);
  const [details, setDetails] = useState(emptyDetails);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Each step starts at the top with focus on its title.
  useLayoutEffect(() => {
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  function removeLine(line: Line) {
    setRemovedLine(line);
    dispatch({ type: "remove", id: line.item.id });
    headingRef.current?.focus();
  }
  function undoRemove() {
    if (!removedLine) return;
    dispatch({ type: "restore", line: removedLine });
    setRemovedLine(null);
    headingRef.current?.focus();
  }
  function finishOrder() {
    dispatch({ type: "clear" });
    setDetails(emptyDetails);
    setStep("done");
  }

  function renderStep() {
    if (step === "done")
      return <h3>Thanks for trying Yolkfolk! Your demo cart is now empty.</h3>;
    if (!count) return <h3>Your cart is empty.</h3>;
    return (
      <>
        {step !== "details" &&
          lines.map((line) => (
            <CartLine
              key={line.item.id}
              line={line}
              editable={step === "cart"}
              onRemove={() => removeLine(line)}
            />
          ))}
        <h3 className="total">
          {eggs} eggs <span>{money(cents)}</span>
        </h3>
        {step === "cart" && (
          <button className="primary" onClick={() => setStep("details")}>
            Demo checkout →
          </button>
        )}
        {step === "details" && (
          <CheckoutForm
            values={details}
            onChange={setDetails}
            onReview={() => setStep("review")}
          />
        )}
        {step === "review" && (
          <OrderReview
            details={details}
            onFinish={finishOrder}
            onEdit={() => setStep("details")}
          />
        )}
        {step !== "cart" && (
          <button className="back" onClick={() => setStep("cart")}>
            Edit demo cart
          </button>
        )}
      </>
    );
  }

  return (
    <Modal
      ref={dialogRef}
      labelledBy="cart-title"
      onClose={onClose}
      closeOnBackdrop
    >
      <div className="drawer">
        <Toast />
        <CloseButton label="Close demo cart" onClick={onClose} />
        <h2 id="cart-title" tabIndex={-1} ref={headingRef}>
          {steps.find(({ id }) => id === step)?.title}
        </h2>
        <p>No payments or real orders.</p>
        <CheckoutSteps current={step} />
        {step === "cart" && removedLine && (
          <div className="undo">
            <span>{removedLine.item.name} removed</span>
            <button className="text-link" onClick={undoRemove}>
              Undo
            </button>
          </div>
        )}
        {renderStep()}
        <button className="back" onClick={onClose}>
          Continue shopping
        </button>
        <span className="sr" role="status">
          {status}
        </span>
      </div>
    </Modal>
  );
}
