import type { ComponentProps } from "react";

// Every prop of a <div>, plus `withLine`.
interface SectionHeadingProps extends ComponentProps<"div"> {
  withLine?: boolean;
}

// The small uppercase text above a title. It starts with a gold line.
export default function SectionHeading({
  children,
  withLine = true,
  ...props
}: SectionHeadingProps) {
  return (
    <div className="eyebrow" {...props}>
      {withLine && <span />}
      {children}
    </div>
  );
}
