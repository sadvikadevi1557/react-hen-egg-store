import { Link, type LinkProps } from "react-router-dom";

interface ProductLinkProps extends Omit<LinkProps, "to" | "state"> {
  productId: string;
}

// Opens the details of a product. `fromShop` tells the details dialog that
// closing it can go back to the same place on the page.
export default function ProductLink({
  productId,
  ...props
}: ProductLinkProps) {
  return (
    <Link to={"/eggs/" + productId} state={{ fromShop: true }} {...props} />
  );
}
