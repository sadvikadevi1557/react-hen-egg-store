import React from "react";

// The small uppercase text above a title. It starts with a gold line.
export default function SectionHeading({
  children,
  withLine = true,
  ...props
}) {
  return (
    <div className="eyebrow" {...props}>
      {withLine && <span />}
      {children}
    </div>
  );
}
