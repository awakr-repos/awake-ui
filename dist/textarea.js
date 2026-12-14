"use client";

// src/textarea/index.tsx
import clsx from "clsx";
import { jsx } from "react/jsx-runtime";
function Textarea({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "textarea",
    {
      className: clsx("awake-textarea", className),
      ...props
    }
  );
}
export {
  Textarea
};
//# sourceMappingURL=textarea.js.map