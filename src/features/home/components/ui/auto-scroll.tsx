import { useEffect } from "react";
export default function AutoScroll() {
  useEffect(() => {
    const section = document.getElementById("makeup-cosmetics");
    const timer = setTimeout(() => {
      section?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 400);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
