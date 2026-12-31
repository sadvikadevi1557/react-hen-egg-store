import { useCart } from "../../context/CartContext";
import { money } from "../../utils/format";

// Reads the cart totals to screen readers. Dialogs need their own copy, because
// the page behind an open dialog is silent.
export default function CartStatus() {
  const { count, eggs, cents } = useCart();
  const cartons = count === 1 ? " carton, " : " cartons, ";
  return (
    <span className="sr" role="status">
      {count + cartons + eggs + " eggs. Total " + money(cents)}
    </span>
  );
}
