import { useEffect, useRef, useState } from "react";

export const Head = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const handleWindowFocus = () => {
      const el = inputRef.current;
      if (!el) return;

      requestAnimationFrame(() => {
        el.focus();
        el.select();
      });
    };

    window.addEventListener("focus", handleWindowFocus);
    return () => {
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, []);

  const [inputTag, setInputTag] = useState("");
  const changeInputTag = async (v: string) => {
    if (v) {
      setInputTag("N/A");
    } else {
      setInputTag("");
    }
  };

  return (
    <div className="justify-centerh flex w-full flex-row items-center pb-1">
      <input
        ref={inputRef}
        type="text"
        spellCheck="false"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        // input outline 激活时无边框
        className="ml-4 h-12 grow ds-round border border-ds-outline bg-ds-secondaryctn px-2 text-3xl opacity-60 outline-none focus:opacity-80"
        onChange={(e) => changeInputTag(e.currentTarget.value)}
      ></input>
      {inputTag && <div className="pl-4 text-3xl font-bold">{inputTag}</div>}
      <img
        data-tauri-drag-region
        className="mx-3 h-12 cursor-grab active:cursor-grabbing"
        src="/w.svg"
        alt=""
      />
    </div>
  );
};
