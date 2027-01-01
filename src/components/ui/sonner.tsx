"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = (props: ToasterProps) => {
  return <Sonner theme="light" position="bottom-right" richColors closeButton {...props} />;
};

export { Toaster };
