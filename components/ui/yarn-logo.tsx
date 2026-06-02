// components/ui/yarn-logo.tsx
export function YarnIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 60" // Широкий viewBox, чтобы вместить текст и клубок
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 1. ТЕКСТ "ThreadHub" (Рендерится шрифтом, но позиционируется здесь) */}
      {/* Мы используем foreignObject для вставки HTML-текста внутрь SVG, чтобы он был частью графики */}
      <foreignObject x="0" y="0" width="100" height="60">
        <div xmlns="http://www.w3.org/1999/xhtml" className="h-full flex items-center">
          <span className="font-yarn text-[#8B6F47] text-4xl leading-none">ThreadHub</span>
        </div>
      </foreignObject>

      {/* 2. НИТЬ, ВЫХОДЯЩАЯ ИЗ БУКВЫ 'b' */}
      {/* Координаты подобраны так, чтобы начинать от конца слова */}
      <path
        d="M 95 35 
           C 105 45, 100 55, 110 50 
           S 120 40, 125 45"
        stroke="#8B6F47"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* 3. КЛУБОК ПРЯЖИ (БЕЖЕВЫЙ) */}
      <g transform="translate(120, 40)">
        {/* Основа клубка */}
        <circle cx="0" cy="0" r="12" fill="#D4A574" stroke="#8B6F47" strokeWidth="1.5" />
        
        {/* Узоры нитей на клубке (детализация) */}
        <path d="M -8 -5 Q 0 -2, 8 -6" stroke="#8B6F47" strokeWidth="1" fill="none" opacity="0.6" />
        <path d="M -9 2 Q 0 5, 9 1" stroke="#8B6F47" strokeWidth="1" fill="none" opacity="0.6" />
        <path d="M -6 8 Q 0 10, 6 7" stroke="#8B6F47" strokeWidth="1" fill="none" opacity="0.6" />
        <path d="M -5 -10 L 5 10" stroke="#8B6F47" strokeWidth="0.5" fill="none" opacity="0.4" />
        <path d="M 8 -8 L -8 8" stroke="#8B6F47" strokeWidth="0.5" fill="none" opacity="0.4" />
        
        {/* Торчащая ниточка */}
        <path d="M 10 -2 Q 15 -5, 18 0" stroke="#D4A574" strokeWidth="1.5" fill="none" />
      </g>
    </svg>
  )
}