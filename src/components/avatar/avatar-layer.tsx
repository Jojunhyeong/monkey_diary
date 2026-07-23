import type { AvatarParts } from "@/types/outfit";

type Layer =
  | "shadow"
  | "body"
  | "hair-back"
  | "bottom"
  | "top"
  | "shoes"
  | "hair-front"
  | "bag"
  | "accessory"
  | "monkey"
  | "decoration";

export function AvatarLayer({ layer, parts }: { layer: Layer; parts: AvatarParts }) {
  const skin = parts.skinTone === "light" ? "#F6D1B5" : parts.skinTone === "medium" ? "#C98E69" : "#85583E";
  if (layer === "shadow") return <ellipse cx="180" cy="458" fill="#D6C4A7" opacity=".42" rx="105" ry="17" />;
  if (layer === "body") {
    return (
      <g stroke="#5B3D2B" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6">
        <circle cx="175" cy="105" fill={skin} r="54" />
        <path d="M139 148c-21 18-31 74-29 134h130c2-60-8-116-29-134z" fill={skin} />
        <path d="M120 190 86 282M230 190l35 92" fill="none" />
        <circle cx="84" cy="287" fill={skin} r="10" /><circle cx="267" cy="287" fill={skin} r="10" />
        <circle cx="157" cy="105" fill="#4D3426" r="4" stroke="none" />
        <circle cx="194" cy="105" fill="#4D3426" r="4" stroke="none" />
        <path d="M164 124c8 6 16 6 23 0" fill="none" />
      </g>
    );
  }
  if (layer === "hair-back") {
    const long = ["long-wave", "straight", "ponytail"].includes(parts.hair);
    return (
      <g fill={parts.hairColor} stroke="#5B3D2B" strokeWidth="6">
        <path d={long ? "M119 94c-4-61 25-82 57-82 39 0 64 29 57 87l-3 112h-109z" : "M121 96c-5-57 23-80 55-80 38 0 63 30 54 83l-15 64h-80z"} />
        {parts.hair === "ponytail" && <path d="M221 64c46-7 54 38 28 75-13 18-38 21-39 1 21-14 20-40 11-76z" />}
        {parts.hair === "high-bun" && <circle cx="177" cy="23" r="28" />}
        {parts.hair === "low-bun" && <circle cx="225" cy="91" r="25" />}
      </g>
    );
  }
  if (layer === "bottom") {
    const skirt = parts.bottom.includes("skirt");
    const shorts = parts.bottom === "shorts";
    return (
      <g fill={parts.bottomColor} stroke="#5B3D2B" strokeLinejoin="round" strokeWidth="6">
        {skirt ? (
          <path d={parts.bottom === "long-skirt" ? "M119 270h112l21 146H98z" : "M119 270h112l20 80H99z"} />
        ) : (
          <>
            <path d={shorts ? "M118 268h116l-3 73h-51l-5-38-5 38h-50z" : "M118 268h116l-8 151h-48l-3-101-4 101h-48z"} />
            {parts.bottomPattern === "check" && <path d="M145 273v140m60-140v140M121 315h109m-110 47h108" fill="none" opacity=".35" stroke="#765138" strokeWidth="3" />}
          </>
        )}
      </g>
    );
  }
  if (layer === "top") {
    const hoodie = parts.top === "hoodie";
    const jacket = parts.top === "denim-jacket" || parts.top === "cardigan";
    return (
      <g fill={parts.topColor} stroke="#5B3D2B" strokeLinejoin="round" strokeWidth="6">
        {hoodie && <path d="M135 159c8-28 72-28 81 0l-12 34h-57z" />}
        <path d={parts.top === "oversized-sweatshirt" || hoodie ? "M120 158c22-12 88-12 111 0l26 102-35 12-8-55 9 55H128l8-55-8 55-35-12z" : "M125 157c21-10 79-10 100 0l22 97-31 9-8-56 8 65h-82l8-65-8 56-31-9z"} />
        {parts.top === "striped-shirt" && <path d="M124 185h104m-99 29h104m-99 29h104" fill="none" opacity=".5" stroke="#765138" strokeWidth="4" />}
        {jacket && <path d="M175 159v110m-31-105 31 42 31-42" fill="none" stroke="#765138" strokeWidth="4" />}
        {parts.top === "blouse" && <path d="M158 160l17 22 18-22m-18 21v88" fill="none" stroke="#765138" strokeWidth="4" />}
      </g>
    );
  }
  if (layer === "shoes") {
    return (
      <g fill={parts.shoesColor} stroke="#5B3D2B" strokeWidth="6">
        <path d={parts.shoes === "ankle-boots" ? "M121 398h52v51h-67c0-20 4-35 15-51z" : "M121 414h52v35h-68c1-18 6-28 16-35z"} />
        <path d={parts.shoes === "ankle-boots" ? "M179 398h49c12 16 17 31 17 51h-66z" : "M179 414h49c10 7 15 17 17 35h-66z"} />
        {parts.shoes === "sandals" && <path d="M118 427h54m8 0h55" fill="none" />}
      </g>
    );
  }
  if (layer === "hair-front") {
    return (
      <g fill={parts.hairColor} stroke="#5B3D2B" strokeWidth="5">
        <path d={parts.hair === "short-bob" ? "M122 90c13-54 94-62 109 4-31-5-53-19-65-40-8 23-22 34-44 36z" : "M120 91c14-55 97-62 112 2-33-4-54-18-68-40-7 21-23 34-44 38z"} />
        {parts.hair === "long-wave" && <path d="M127 103c-15 25-9 58 8 76m84-76c15 25 9 58-8 76" fill="none" />}
      </g>
    );
  }
  if (layer === "bag" && parts.bag !== "none") {
    return (
      <g fill={parts.bagColor} stroke="#5B3D2B" strokeWidth="5">
        {parts.bag === "backpack" ? <path d="M224 184h45v91h-45z" /> : <path d="M231 246h56v54h-56z" />}
        <path d="M205 165c40 12 57 43 55 82" fill="none" />
      </g>
    );
  }
  if (layer === "accessory" && parts.accessory !== "none") {
    if (parts.accessory === "glasses") return <g fill="none" stroke="#5B3D2B" strokeWidth="4"><circle cx="157" cy="105" r="13" /><circle cx="194" cy="105" r="13" /><path d="M170 105h11" /></g>;
    if (parts.accessory === "cap") return <path d="M125 67c6-44 93-46 102 1-34-7-69-8-102-1zm99 0 32 13c-13 8-28 7-44-3z" fill={parts.topColor} stroke="#5B3D2B" strokeWidth="5" />;
    return <path d="m213 52 21-14 7 22-19 12z" fill="#FFB89A" stroke="#5B3D2B" strokeWidth="4" />;
  }
  if (layer === "monkey") {
    const waving = parts.monkeyPose === "waving";
    const sleeping = parts.monkeyPose === "sleeping";
    return (
      <g transform={parts.monkeyPose === "hugging" ? "translate(-20 -12)" : ""} stroke="#5B3D2B" strokeLinecap="round" strokeWidth="5">
        <ellipse cx="311" cy="408" fill="#A96E45" rx="44" ry={sleeping ? "27" : "48"} />
        <circle cx="281" cy="368" fill="#A96E45" r="17" /><circle cx="341" cy="368" fill="#A96E45" r="17" />
        <circle cx="311" cy="372" fill="#F6D6AA" r="36" />
        <circle cx="298" cy="369" fill="#4D3426" r="3" /><circle cx="324" cy="369" fill="#4D3426" r="3" />
        <path d={sleeping ? "M300 383c8 4 15 4 22 0" : "M302 384c6 6 13 6 19 0"} fill="none" />
        <path d={waving ? "M277 410c-28-40-11-58 7-40" : "M282 412c-15 8-18 20-12 32"} fill="none" strokeWidth="8" />
        {parts.monkeyPose === "sitting-banana" && <path d="M303 420c18-14 32 0 29 17-19 7-36-1-42-15 15 5 27 3 35-6" fill="#FFD968" />}
      </g>
    );
  }
  if (layer === "decoration") {
    return <g fill="#FFD968"><circle cx="62" cy="110" r="5" /><path d="m69 85 4 11 11 4-11 4-4 11-4-11-11-4 11-4z" /><circle cx="320" cy="86" r="4" /></g>;
  }
  return null;
}
