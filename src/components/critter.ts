// Animated SVG animal artwork, ported from the prototype. Original art.
export function critterSVG(id: string): string {
  var eye = function(cx: number, cy: number, r?: number){ return '<g class="eye"><circle cx="'+cx+'" cy="'+cy+'" r="'+(r||6)+'" fill="#22334d"/><circle cx="'+(cx+2)+'" cy="'+(cy-2)+'" r="2" fill="#fff"/></g>'; };
  var blush = function(x1: number, x2: number, y: number){ return '<ellipse cx="'+x1+'" cy="'+y+'" rx="10" ry="6" fill="#ffb3d1" opacity=".75"/><ellipse cx="'+x2+'" cy="'+y+'" rx="10" ry="6" fill="#ffb3d1" opacity=".75"/>'; };
  var mouth = '<path d="M92 118 q8 7 16 0" stroke="#22334d" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  var open = '<svg class="critter" viewBox="0 0 200 200" role="img" aria-hidden="true"><g class="bob">';
  var close = '</g></svg>';
  switch(id){
    case "dewey": return open +
      '<g class="tail"><path d="M150 168 q44 -6 40 -52 q-2 -20 -18 -24 q10 34 -22 52 z" fill="#8a5a3b"/><path d="M172 92 q16 4 18 24 q1 12 -6 22 q-4 -26 -12 -46z" fill="#fff4e6"/></g>'+
      '<ellipse cx="100" cy="168" rx="46" ry="28" fill="#f3e2cc"/>'+
      '<g class="ear"><path d="M52 62 L44 22 L84 40 Z" fill="#8a5a3b"/><path d="M56 54 L51 32 L74 42 Z" fill="#ffb3d1"/></g>'+
      '<g class="ear"><path d="M148 62 L156 22 L116 40 Z" fill="#8a5a3b"/><path d="M144 54 L149 32 L126 42 Z" fill="#ffb3d1"/></g>'+
      '<circle cx="100" cy="92" r="56" fill="#fdf3e3"/>'+
      '<path d="M48 78 a56 56 0 0 1 104 0 q-14 -22 -30 -8 q-10 -14 -22 -14 q-12 0 -22 14 q-16 -14 -30 8z" fill="#8a5a3b"/>'+
      '<ellipse cx="100" cy="116" rx="26" ry="19" fill="#fff"/>'+
      '<g class="eye"><circle cx="78" cy="94" r="7" fill="#2b7de0"/><circle cx="80" cy="91" r="2.4" fill="#fff"/></g>'+
      '<g class="eye"><circle cx="122" cy="94" r="7" fill="#2b7de0"/><circle cx="124" cy="91" r="2.4" fill="#fff"/></g>'+
      '<path d="M95 110 h10 l-5 6 z" fill="#ff8a7a"/>'+ mouth + blush(60,140,112)+
      '<path d="M40 106 h-22 M42 116 l-20 6 M160 106 h22 M158 116 l20 6" stroke="#c9a582" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M70 142 q30 14 60 0 l-4 12 q-26 10 -52 0 z" fill="#2b7de0"/><circle cx="100" cy="160" r="8" fill="#ffc94d"/>'+
      '<ellipse cx="72" cy="190" rx="16" ry="8" fill="#fff"/><ellipse cx="128" cy="190" rx="16" ry="8" fill="#fff"/>'+
      '<g class="wave"><ellipse cx="150" cy="146" rx="13" ry="17" fill="#fff" transform="rotate(24 150 146)"/></g>'+ close;
    case "barnaby": return open +
      '<ellipse cx="100" cy="172" rx="52" ry="26" fill="#eef6ff"/>'+
      '<circle cx="56" cy="48" r="19" fill="#fff" stroke="#d7e6f7" stroke-width="3"/><circle cx="144" cy="48" r="19" fill="#fff" stroke="#d7e6f7" stroke-width="3"/>'+
      '<circle cx="56" cy="48" r="9" fill="#ffd9e8"/><circle cx="144" cy="48" r="9" fill="#ffd9e8"/>'+
      '<circle cx="100" cy="98" r="60" fill="#ffffff" stroke="#d7e6f7" stroke-width="3"/>'+
      '<ellipse cx="100" cy="122" rx="28" ry="21" fill="#eef6ff"/>'+
      eye(76,92)+eye(124,92)+
      '<ellipse cx="100" cy="114" rx="10" ry="7" fill="#22334d"/>'+
      '<path d="M100 121 v6 M100 127 q-8 7 -15 2 M100 127 q8 7 15 2" stroke="#22334d" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+
      blush(58,142,112)+
      '<circle cx="76" cy="92" r="19" fill="none" stroke="#2b7de0" stroke-width="4"/><circle cx="124" cy="92" r="19" fill="none" stroke="#2b7de0" stroke-width="4"/><path d="M95 90 h10" stroke="#2b7de0" stroke-width="4"/>'+
      '<path d="M58 150 q42 18 84 0 l-6 20 q-36 14 -72 0 z" fill="#1fb6a6"/><path d="M126 166 l8 26 h-18 l-4 -22z" fill="#159a8c"/>'+ close;
    case "hazel": return open +
      '<g class="tail"><path d="M142 186 q58 -10 50 -84 q-6 -58 -52 -66 q30 34 12 74 q-14 32 -34 44 q8 26 24 32z" fill="#c96f35"/><path d="M150 60 q34 14 36 52 q-14 -30 -36 -52z" fill="#e08a4c"/></g>'+
      '<ellipse cx="92" cy="166" rx="42" ry="30" fill="#e08a4c"/><ellipse cx="92" cy="172" rx="24" ry="20" fill="#fff1de"/>'+
      '<g class="ear"><path d="M54 58 L46 18 L80 38 Z" fill="#c96f35"/><path d="M50 20 l-4 -12 M56 24 l0 -13" stroke="#8a4a20" stroke-width="4" stroke-linecap="round"/></g>'+
      '<g class="ear"><path d="M130 58 L138 18 L104 38 Z" fill="#c96f35"/><path d="M134 20 l4 -12 M128 24 l0 -13" stroke="#8a4a20" stroke-width="4" stroke-linecap="round"/></g>'+
      '<circle cx="92" cy="92" r="52" fill="#e89a58"/>'+
      '<ellipse cx="92" cy="114" rx="26" ry="19" fill="#fff1de"/>'+
      eye(70,90)+eye(114,90)+
      '<path d="M87 108 h10 l-5 6 z" fill="#8a4a20"/>'+
      '<path d="M84 122 q8 6 16 0" stroke="#22334d" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+
      '<rect x="87" y="124" width="10" height="11" rx="3" fill="#fff" stroke="#e5cdb2"/>'+
      blush(54,130,108)+
      '<ellipse cx="92" cy="162" rx="15" ry="18" fill="#a9713d"/><path d="M76 152 a16 10 0 0 1 32 0 z" fill="#6e4a24"/><path d="M92 140 q4 -8 12 -8" stroke="#6e4a24" stroke-width="4" fill="none" stroke-linecap="round"/>'+ close;
    case "willow": return open +
      '<g class="tail"><path d="M148 176 q42 2 44 -40 q-16 22 -44 18z" fill="#7d90ad"/></g>'+
      '<ellipse cx="100" cy="170" rx="46" ry="27" fill="#93a7c4"/><ellipse cx="100" cy="176" rx="25" ry="18" fill="#e8eff8"/>'+
      '<g class="ear"><path d="M54 60 L42 14 L86 36 Z" fill="#7d90ad"/><path d="M57 50 L50 26 L76 38 Z" fill="#ffd9e8"/></g>'+
      '<g class="ear"><path d="M146 60 L158 14 L114 36 Z" fill="#7d90ad"/><path d="M143 50 L150 26 L124 38 Z" fill="#ffd9e8"/></g>'+
      '<circle cx="100" cy="94" r="55" fill="#a9bcd6"/>'+
      '<path d="M46 96 l-14 16 20 2 M154 96 l14 16 -20 2" fill="#93a7c4"/>'+
      '<path d="M62 70 a55 55 0 0 1 76 0 q-18 -12 -38 -12 q-20 0 -38 12z" fill="#7d90ad"/>'+
      '<ellipse cx="100" cy="120" rx="27" ry="20" fill="#f4f8fd"/>'+
      eye(77,94)+eye(123,94)+
      '<ellipse cx="100" cy="113" rx="10" ry="7" fill="#22334d"/>'+
      '<path d="M100 120 v5 M100 125 q-7 6 -14 2 M100 125 q7 6 14 2" stroke="#22334d" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+
      blush(60,140,112)+
      '<path d="M66 146 h68 l-34 26 z" fill="#1fb6a6"/><circle cx="100" cy="158" r="5" fill="#ffc94d"/>'+ close;
    case "fidget": return open +
      '<g class="tail"><path d="M146 178 q46 -2 42 -44 q-14 24 -42 24z" fill="#b08968"/></g>'+
      '<path d="M62 196 q-6 -52 22 -78 q-16 -34 6 -58 l34 0 q20 24 6 56 q28 28 20 80 z" fill="#d9b48f"/>'+
      '<ellipse cx="102" cy="168" rx="30" ry="30" fill="#fdf3e3"/>'+
      '<circle cx="64" cy="52" r="13" fill="#b08968"/><circle cx="140" cy="52" r="13" fill="#b08968"/>'+
      '<circle cx="64" cy="52" r="6" fill="#ffb3d1"/><circle cx="140" cy="52" r="6" fill="#ffb3d1"/>'+
      '<ellipse cx="102" cy="88" rx="52" ry="48" fill="#fdf3e3"/>'+
      '<path d="M52 78 a52 48 0 0 1 100 0 q-6 20 -24 16 q-10 -10 -26 -10 q-16 0 -26 10 q-18 4 -24 -16z" fill="#8a5a3b"/>'+
      '<ellipse cx="102" cy="112" rx="24" ry="17" fill="#fff"/>'+
      eye(80,88)+eye(124,88)+
      '<ellipse cx="102" cy="106" rx="8" ry="6" fill="#ff8a7a"/>'+
      '<path d="M94 118 q8 6 16 0" stroke="#22334d" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+
      blush(62,142,104)+
      '<path d="M58 104 h-20 M60 114 l-18 6 M146 104 h20 M144 114 l18 6" stroke="#c9a582" stroke-width="3" stroke-linecap="round"/>'+
      '<g class="wave"><ellipse cx="146" cy="140" rx="11" ry="16" fill="#b08968" transform="rotate(20 146 140)"/></g>'+ close;
    case "fern": return open +
      '<g class="tail"><path d="M140 188 q56 -6 52 -66 q-2 -26 -24 -34 q12 44 -28 70 q-12 16 0 30z" fill="#e8713a"/><path d="M168 88 q22 8 24 34 q1 16 -8 30 q-6 -34 -16 -64z" fill="#fff4e6"/></g>'+
      '<ellipse cx="96" cy="170" rx="44" ry="27" fill="#f07f45"/><ellipse cx="96" cy="176" rx="24" ry="18" fill="#fff4e6"/>'+
      '<g class="ear"><path d="M52 62 L38 8 L88 36 Z" fill="#e8713a"/><path d="M54 50 L46 20 L78 36 Z" fill="#5b3a29"/></g>'+
      '<g class="ear"><path d="M140 62 L154 8 L104 36 Z" fill="#e8713a"/><path d="M138 50 L146 20 L114 36 Z" fill="#5b3a29"/></g>'+
      '<circle cx="96" cy="94" r="54" fill="#f58a4c"/>'+
      '<path d="M44 92 q10 44 52 44 q42 0 52 -44 q-14 10 -26 2 q-8 12 -26 12 q-18 0 -26 -12 q-12 8 -26 -2z" fill="#fff4e6"/>'+
      eye(74,90)+eye(118,90)+
      '<path d="M90 112 h12 l-6 7 z" fill="#5b3a29"/>'+
      '<path d="M88 126 q8 6 16 0" stroke="#22334d" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+
      blush(56,136,108)+
      '<path d="M68 148 q28 12 56 0 l-4 11 q-24 9 -48 0z" fill="#7cc0ff"/><circle cx="96" cy="164" r="7" fill="#ffc94d"/>'+ close;
    case "miso": return open +
      '<g class="tail"><path d="M148 176 q44 -4 38 -54 q-2 -18 -16 -22 q8 32 -22 50z" fill="#2b2f3a"/></g>'+
      '<ellipse cx="100" cy="170" rx="45" ry="27" fill="#2b2f3a"/>'+
      '<g class="ear"><path d="M54 62 L44 18 L86 38 Z" fill="#2b2f3a"/><path d="M58 52 L52 30 L76 40 Z" fill="#8f7bb5"/></g>'+
      '<g class="ear"><path d="M146 62 L156 18 L114 38 Z" fill="#2b2f3a"/><path d="M142 52 L148 30 L124 40 Z" fill="#8f7bb5"/></g>'+
      '<circle cx="100" cy="94" r="55" fill="#343947"/>'+
      '<g class="eye"><circle cx="78" cy="92" r="8" fill="#ffc94d"/><circle cx="78" cy="92" r="3.4" fill="#22334d"/><circle cx="80" cy="89" r="1.8" fill="#fff"/></g>'+
      '<g class="eye"><circle cx="122" cy="92" r="8" fill="#ffc94d"/><circle cx="122" cy="92" r="3.4" fill="#22334d"/><circle cx="124" cy="89" r="1.8" fill="#fff"/></g>'+
      '<path d="M95 110 h10 l-5 6 z" fill="#ff8a7a"/>'+
      '<path d="M92 122 q8 6 16 0" stroke="#e8eff8" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+
      '<ellipse cx="60" cy="110" rx="10" ry="6" fill="#8f7bb5" opacity=".55"/><ellipse cx="140" cy="110" rx="10" ry="6" fill="#8f7bb5" opacity=".55"/>'+
      '<path d="M40 104 h-22 M42 114 l-20 6 M160 104 h22 M158 114 l20 6" stroke="#9fb2cc" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M70 144 q30 14 60 0 l-4 12 q-26 10 -52 0z" fill="#5b4a8a"/>'+
      '<path d="M106 156 a10 10 0 1 0 6 16 a13 13 0 1 1 -6 -16z" fill="#ffc94d"/>'+ close;
    default: return open + '<circle cx="100" cy="100" r="55" fill="#7cc0ff"/>' + eye(80,95) + eye(120,95) + mouth + close;
  }
}

/* ================= state + persistence ================= */
