import { useState } from "react";

type Props = {
  label?: string;
  onSubmit: (value: string) => void;
  buttonLabel?: string;
};

export default function InputPopup({
  label,
  onSubmit,
  buttonLabel = "Submit",
}: Props) {
  const [value, setValue] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit(value);
  }

  return (
    <form onSubmit={handleSubmit}>
      {label && <label>{label}</label>}
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus
      />
      <button type="submit">{buttonLabel}</button>
    </form>
  );
}