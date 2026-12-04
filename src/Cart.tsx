import { useEffect, useRef, useState } from "react";
import { finishes } from "./variants";
export function loadBag(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem("aurex-bag") || "null");
    if (
      Array.isArray(v) &&
      v.length === 3 &&
      v.every((n) => Number.isInteger(n) && n >= 0 && n <= 99)
    )
      return v;
  } catch {
    /* Storage is optional. */
  }
  return [0, 0, 0];
}
export function Cart({
  bag,
  setBag,
  open,
  close,
}: {
  bag: number[];
  setBag: (b: number[]) => void;
  open: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [ordered, setOrdered] = useState(false);
  useEffect(() => {
    if (open) {
      setOrdered(false);
      ref.current?.showModal();
    } else ref.current?.close();
  }, [open]);
  const count = bag.reduce((a, b) => a + b, 0);
  return (
    <dialog
      aria-label="Shopping bag"
      className="bag"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="bag-inner">
        <div className="row">
          <h2>Your bag</h2>
          <button className="icon" onClick={close} aria-label="Close bag">
            ×
          </button>
        </div>
        {ordered ? (
          <p role="status">
            Demo order complete. Thank you for exploring AUREX ONE.
          </p>
        ) : count === 0 ? (
          <p>Your bag is empty.</p>
        ) : (
          <>
            {bag.map(
              (n, i) =>
                n > 0 && (
                  <div className="bag-item" key={i}>
                    <img
                      className={"finish-" + i}
                      src="/images/product.webp"
                      alt=""
                    />
                    <div>
                      <strong>AUREX ONE</strong>
                      <p>{finishes[i]}</p>
                      <div className="quantity">
                        <button
                          aria-label={"Remove one " + finishes[i]}
                          onClick={() =>
                            setBag(bag.map((q, k) => (k === i ? q - 1 : q)))
                          }
                        >
                          −
                        </button>
                        {n}
                        <button
                          disabled={n >= 99}
                          aria-label={"Add one " + finishes[i]}
                          onClick={() =>
                            setBag(bag.map((q, k) => (k === i ? q + 1 : q)))
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <span>${n * 399}</span>
                  </div>
                ),
            )}
            <div className="row">
              <b>Subtotal</b>
              <b>${count * 399}</b>
            </div>
            <p>Concept checkout. No payment is collected.</p>
            <button
              className="pill"
              onClick={() => {
                setBag([0, 0, 0]);
                setOrdered(true);
              }}
            >
              Complete demo order
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
