import React, { useState } from "react";
import { PICKUP_TIMES, validateCheckout } from "../../utils/checkout";

const sampleDetails = {
  name: "Robin Green",
  email: "robin@example.com",
  slot: PICKUP_TIMES[0],
};

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={"demo-" + id}>{label}</label>
      {children}
      {error && (
        <small role="alert" id={"error-" + id}>
          {error}
        </small>
      )}
    </div>
  );
}

export default function CheckoutForm({ values, onChange, onReview }) {
  // Errors appear after the first try and then update while typing.
  const [attempted, setAttempted] = useState(false);
  const errors = attempted ? validateCheckout(values) : {};

  function handleSubmit(event) {
    event.preventDefault();
    setAttempted(true);
    const [firstInvalid] = Object.keys(validateCheckout(values));
    if (firstInvalid)
      event.currentTarget.elements.namedItem(firstInvalid).focus();
    else onReview();
  }

  // The props that every input and select shares.
  const inputProps = (id) => ({
    id: "demo-" + id,
    name: id,
    value: values[id],
    required: true,
    onChange: (e) => onChange({ ...values, [id]: e.target.value }),
    "aria-invalid": Boolean(errors[id]),
    "aria-describedby": errors[id] ? "error-" + id : undefined,
  });

  return (
    <form noValidate autoComplete="off" onSubmit={handleSubmit}>
      <h3>Farm stand pickup</h3>
      <p>Use fictional details. Nothing is sent or saved.</p>
      <button
        type="button"
        className="text-link"
        onClick={() => onChange(sampleDetails)}
      >
        Use sample details
      </button>
      <Field id="name" label="Pickup name" error={errors.name}>
        <input {...inputProps("name")} type="text" maxLength={100} />
      </Field>
      <Field id="email" label="Email" error={errors.email}>
        <input {...inputProps("email")} type="email" maxLength={100} />
      </Field>
      <Field id="slot" label="Pickup window" error={errors.slot}>
        <select {...inputProps("slot")}>
          <option value="">Select a time</option>
          {PICKUP_TIMES.map((time) => (
            <option key={time}>{time}</option>
          ))}
        </select>
      </Field>
      <button className="primary">Review demo order →</button>
    </form>
  );
}
