"use client";
import { useState } from "react";
export function Newsletter() {
  const [msg, setMsg] = useState("");
  return (
    <form className="wrap section" onSubmit={(e) => { e.preventDefault(); setMsg("Your address looks good. Sign-up isn’t connected yet, so nothing was sent."); e.currentTarget.reset(); }}>
      <label htmlFor="email" className="h2 block">Letters from the studio</label>
      <div className="flex max-w-xl gap-3 border-b border-current"><input id="email" type="email" required placeholder="Email address" className="grow bg-transparent py-3" /><button>Subscribe</button></div>
      <p role="status" className="pt-3">{msg}</p>
    </form>
  );
}
