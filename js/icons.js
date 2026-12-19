(() => {
  const signs={
    palace:`<circle cx="24" cy="13" r="8.4" fill="#b3331e" stroke="none"/>
      <path fill="currentColor" stroke="none" d="M9 9L12 10 15 9H33L36 10 39 9 37 12 35 12C36 15 41 18 45 17L42 20H6L3 17Q9 18 13 12H11ZM13 13Q12 16 9 18L39 18Q36 16 35 13ZM2 25Q7 26 14 22H34Q41 26 46 25L42 28H6ZM7 39H41V40.6H7ZM4 42H44V43.8H4Z"/>
      <path stroke-width="1.4" d="M11 20V22M37 20V22M18 20V22M30 20V22M9 28V38M14 28V38M19 28V38M24 28V38M29 28V38M34 28V38M39 28V38M9 31H39M7 36H41M18 14L16 17M22 14L21 17M26 14L27 17M30 14L32 17"/>`,
    mark:`<path fill="#b73622" stroke="none" d="M2 3Q4 1 11 2L21 2L22 20Q21 23 12 22L2 22Z"/><path stroke="#ffe4ae" stroke-width="1.35" d="M7 6H5V18H7M5 10H8M5 14H8M11 5V19M9 8H13V15H10M15 5H19V11H16V18H19M16 14H19"/>`,
    sound:'M3 9H7L12 4V20L7 15H3Z M16 8Q20 12 16 16M19 5Q26 12 19 19',
    mute:'M3 9H7L12 4V20L7 15H3Z M16 9L22 15M22 9L16 15',
    poster:'M6 3H20V19H6Q3 19 3 16V5Q3 3 6 3M7 3V19M4 19Q4 22 8 22H21M10 7H17V13H10ZM11 16H16',
    grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
    right:'M9 5L16 12L9 19',
    play:'<path fill="currentColor" stroke-width="1.6" d="M6.5 4L19.5 12L6.5 20Z"/>',
    pause:'<path stroke-width="4" d="M8 5V19M16 5V19"/>',
    layers:'M2 9L12 3L22 9L12 15ZM2 14L12 20L22 14',
    evolve:'<circle cx="12" cy="12" r="9.4"/><path d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M12 7V12L15.8 14.4"/><circle cx="12" cy="12" r="1.1"/>',
    combine:'M3 4H10V11H3ZM3 14H10V21H3ZM13 14H20V21H13ZM16 2L21 7L16 12L11 7Z',
    brush:'M10 14L18.5 3.5Q22 0 21 4L13 16ZM10 14Q6 13 5 18Q4.5 20 2 21Q12 22 13 16M16.5 6L19 8M8 18L5 20',
    close:'M5 5L19 19M19 5L5 19',
    plus:'M4 12H20M12 4V20',
    book:'M12 6Q6 2 2 5V19Q7 16 12 20Q17 16 22 19V5Q18 2 12 6V20M5 8L9 9M5 11L9 12M15 9L19 8M15 12L19 11',
    reset:'M4 10A8.5 8.5 0 1 1 5 17M4 4V10H10',
    undo:'M9 4L3 10L9 16M3 10H14Q22 10 20 17Q19 21 11 20',
    lamp:'M9 17Q9 15 6 12A7 7 0 1 1 18 12Q15 15 15 17ZM10 21H14M12 17V11L9 8M12 11L15 8',
    seal:'M9 9Q5 2 12 2Q19 2 15 9V12Q21 12 21 16V17H3V16Q3 12 9 12ZM4 21H20',
    save:'M12 2V16M6 10L12 16L18 10M3 15V21H21V15',
    next:'M3 12H21M15 6L21 12L15 18',
    lock:'M6 10H18V21H6ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
    flower:'M2 12L7 8L12 12L7 16ZM12 12L17 8L22 12L17 16ZM12 2L16 7L12 12L8 7ZM12 12L16 17L12 22L8 17Z'
  };
  function icon(name) {
    const v=name==='palace'?48:24,d=signs[name];
    return '<svg aria-hidden="true" focusable="false" viewBox="0 0 '+v+' '+v+'" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">'+(d[0]==='<'?d:'<path d="'+d+'"/>')+'</svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon)});
  ZY.icon=icon;
})();
