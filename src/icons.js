const paths={
 eye:'<path d="M1 12Q12 -1 23 12Q12 25 1 12Z"/><circle cx="12" cy="12" r="4.3"/><path d="M12 9v6M12 1v2m0 18v2M5 4l1.5 1.5m11 13L19 20M5 20l1.5-1.5m11-13L19 4"/>',
 book:'<path d="M2 4Q6 2 12 5Q17 2 22 4V20Q16 18 12 21Q7 18 2 20ZM12 5V21M5 8l4 .7M5 12l4 .7M15 9l4-1M15 13l4-1"/>',
 arrow:'<path d="M3 12H21M13 4L21 12L13 20"/>',
 letter:'<path d="M2 4H22V19H2ZM2 4L12 13L22 4M2 19L9 10M22 19L15 10"/>',
 pin:'<path d="M12 22S4.5 14.5 4.5 9A7.5 7.5 0 0 1 19.5 9C19.5 14.5 12 22 12 22Z"/><circle cx="12" cy="9" r="3"/>',
 mute:'<path d="M3 9H7L13 4V20L7 15H3ZM17 9L22 15M17 15L22 9"/>',
 volume:'<path d="M2 9H6L12 4V20L6 15H2ZM15 8Q20 12 15 16M18 5Q26 12 18 19"/>',
 full:'<path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>',
 settings:'<path d="M2 5H8M12 5H22M2 12H14M18 12H22M2 19H6M10 19H22"/><circle cx="10" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="19" r="2"/>',
 check:'<path d="M4 13L9 18L21 5"/>',
 close:'<path d="M5 5L19 19M19 5L5 19"/>',
 link:'<path d="M9 6L12 3A6.4 6.4 0 0 1 21 12L18 15M15 18L12 21A6.4 6.4 0 0 1 3 12L6 9M8 16L16 8"/>',
 light:'<path d="M7 9L6 3H18L17 9L15 19H9ZM4 8L12 1L20 8H4M10 11L12 16L14 11M7 22H17M12 19V22"/>',
 bag:'<path d="M7 6V3H17V6M2 6H22V20H2ZM2 11Q12 16 22 11M11 12H13V15H11Z"/>',
 note:'<path d="M6 2H15L20 7V22H4V2ZM14 2V8H20M8 12H16M8 16H15"/>',
 search:'<circle cx="10.2" cy="10.1" r="7"/><path d="M15.5 15.5L22 22"/>',
 walk:'<circle cx="13" cy="4" r="2"/><path d="M4 13L8 9L12 8L16 12H20M12 8L10 14L15 17L16 22M10 14L7 21H4"/>',
 hint:'<path d="M7 8A5 5 0 0 1 17 8Q17 11 14 12T12 16M12 20V21"/><circle cx="12" cy="12" r="11"/>'
};
export const icon=(name)=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
export function crest(){
 let rays='';
 for(let i=0;i<48;i++){
  const h=i%12===0?4:i%6===0?9:i%3===0?14:18;
  rays+='<path d="M60 '+h+'V25" transform="rotate('+i*7.5+' 60 60)" stroke-width="'+(i%3===0?1.2:.69)+'"/>';
 }
 return '<svg viewBox="0 0 120 120" class="crest" aria-hidden="true" stroke="currentColor" fill="none">'+rays+'<circle cx="60" cy="60" r="40"/><circle cx="60" cy="60" r="34" stroke-width="1.3"/><circle cx="60" cy="60" r="30" stroke-dasharray="1 3"/><path d="M15 60Q60 18 105 60Q60 102 15 60Z" stroke-width="1.7"/><path d="M60 7L65 32 60 44 55 32ZM60 113L55 88 60 76 65 88ZM8 60L15 57 21 60 15 63ZM112 60L105 63 99 60 105 57Z" fill="currentColor"/><circle cx="60" cy="60" r="16.5" stroke-width="1.8"/><circle cx="60" cy="60" r="11.5"/><path d="M60 49Q70 60 60 71Q50 60 60 49Z" fill="currentColor"/></svg>';
}
