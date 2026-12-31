import {
  type ChangeEvent,
  type ReactNode,
  type SubmitEvent,
  useState,
} from "react";
import {
  type CheckoutDetails,
  type CheckoutErrors,
  PICKUP_TIMES,
  validateCheckout,
} from "../../utils/checkout";

const sampleDetails: CheckoutDetails = {
  name: "Robin Green",
  email: "robin@example.com",
  slot: PICKUP_TIMES[0],
};

interface FieldProps {
  id: keyof CheckoutDetails;
  label: string;
  error?: string;
  children: ReactNode;
}

function Field({ id, label, error, children }: FieldProps) {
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

interface CheckoutFormProps {
  values: CheckoutDetails;
  onChange: (values: CheckoutDetails) => void;
  onReview: () => void;
}

export default function CheckoutForm({
  values,
  onChange,
  onReview,
}: CheckoutFormProps) {
  // Errors appear after the first try and then update while typing.
  const [attempted, setAttempted] = useState(false);
  const errors: CheckoutErrors = attempted ? validateCheckout(values) : {};

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    const [firstInvalid] = Object.keys(validateCheckout(values));
    if (!firstInvalid) return onReview();
    const input = event.currentTarget.elements.namedItem(firstInvalid);
    if (input instanceof HTMLElement) input.focus();
  }

  // The props that every input and select shares.
  const inputProps = (id: keyof CheckoutDetails) => ({
    id: "demo-" + id,
    name: id,
    value: values[id],
    required: true,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onChange({ ...values, [id]: e.target.value }),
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
