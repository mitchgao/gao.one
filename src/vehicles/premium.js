export function premium({ wheels, petals, wipers }) {
  return `<svg viewBox="180 177 842 381" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
  <!-- Same drawing scale and ground plane as model-x.svg. The wheelbase
       projects to (381,-28.26) here and (391,-29) on the longer Model X. -->
  <defs>
    <linearGradient id="quicksilver" x2=".08" y2="1">
      <stop stop-color="#677c97"/><stop offset=".21" stop-color="#bdcbd8"/>
      <stop offset=".38" stop-color="#eef0ec"/><stop offset=".46" stop-color="#becbdc"/>
      <stop offset=".62" stop-color="#8c9db2"/><stop offset=".79" stop-color="#666e80"/>
      <stop offset=".9" stop-color="#bbb8b3"/><stop offset="1" stop-color="#626c7b"/>
    </linearGradient>
    <linearGradient id="yHood" x1=".4" x2=".45" y2="1">
      <stop stop-color="#e3ebf4"/><stop offset=".42" stop-color="#c7d5e3"/>
      <stop offset="1" stop-color="#8a9bb2"/>
    </linearGradient>
    <linearGradient id="yFascia" x2=".98" y2=".2">
      <stop stop-color="#f9ebd3"/><stop offset=".12" stop-color="#bfc8d4"/>
      <stop offset=".5" stop-color="#98a7ba"/><stop offset=".84" stop-color="#c4d1df"/>
      <stop offset="1" stop-color="#98a8bb"/>
    </linearGradient>
    <linearGradient id="yFlank" gradientUnits="userSpaceOnUse" x1="785" y1="329" x2="801" y2="463">
      <stop stop-color="#d1dce9"/><stop offset=".09" stop-color="#9baabe"/>
      <stop offset=".54" stop-color="#728198"/><stop offset=".78" stop-color="#646d7f"/>
      <stop offset=".93" stop-color="#c1b8ab"/><stop offset="1" stop-color="#555e6b"/>
    </linearGradient>
    <linearGradient id="ySky" x2=".3" y2="1">
      <stop stop-color="#223043"/><stop offset=".21" stop-color="#849db6"/>
      <stop offset=".57" stop-color="#4b6784"/><stop offset="1" stop-color="#24344b"/>
    </linearGradient>
    <linearGradient id="ySideGlass" x2=".33" y2="1">
      <stop stop-color="#111d2d"/><stop offset=".56" stop-color="#304459"/><stop offset="1" stop-color="#566d82"/>
    </linearGradient>
    <radialGradient id="yShadow">
      <stop stop-color="#141228" stop-opacity=".94"/><stop offset=".65" stop-color="#241f37" stop-opacity=".78"/><stop offset="1" stop-color="#31223b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="yTire">
      <stop offset=".76" stop-color="#1d1e27"/><stop offset=".87" stop-color="#373844"/><stop offset="1" stop-color="#1a1c25"/>
    </radialGradient>
    <linearGradient id="ySpoke" x2=".7" y2="1">
      <stop stop-color="#bdc3cf"/><stop offset=".55" stop-color="#7c8291"/><stop offset="1" stop-color="#424958"/>
    </linearGradient>
    <g id="blade">
      <path fill="url(#ySpoke)" stroke="#292d3a" stroke-width="2" d="M-13-10L-29-60Q-12-71 11-67L22-61L10-10Z"/>
      <path fill="#444855" d="M-11-13L-25-57L-16-46L-4-17ZM8-12L18-58L22-61L13-15Z"/>
      <path fill="#ced4dc" d="M-26-60L-7-66L11-65L-19-59L-11-34Z"/>
    </g>
    <g id="aero">
      <circle r="87" fill="url(#yTire)" stroke="#171a24" stroke-width="2"/>
      <circle r="74" fill="#252935" stroke="#545866" stroke-width="2"/>
      <circle r="69" fill="#151b26" stroke="#9ba2af" stroke-width="2"/>
      <circle r="52" fill="#393c48" stroke="#565965" stroke-width="3"/>
      <circle r="45" fill="#242631"/>
      <g class="spokes">${petals}</g>
      <circle r="16" fill="#525666" stroke="#9299a8" stroke-width="2"/>
      <circle r="12" fill="#303440"/>
      <path fill="#cfd5df" d="M-8-5Q0-8 8-5L3-3L0 9L-2-3Z"/>
    </g>
  </defs>

  <ellipse cx="601" cy="491" rx="452" ry="62" fill="url(#yShadow)" transform="rotate(-3 601 491)"/>
  <ellipse cx="552" cy="541" rx="128" ry="18" fill="url(#yShadow)"/>
  <ellipse cx="934" cy="499" rx="92" ry="13" fill="url(#yShadow)"/>
  <path fill="#11141d" d="M214 461L249 485Q268 515 343 501L485 512Q504 552 570 548L626 502L878 472Q898 511 951 504L1000 441L994 321L499 330Z"/>
  ${wheels}
  <!-- Roof, doors and quarter panels -->
  <path fill="url(#quicksilver)" stroke="#384351" stroke-width="3" d="M193 460L196 407L199 375L210 351Q244 311 359 284C471 201 510 185 664 186C814 182 855 185 951 253L997 283Q1007 285 1007 305L1006 340Q1020 379 1007 428L994 450C994 321 912 324 899 467L638 498C659 330 506 308 492 512Q322 508 208 475Z"/>
  <path fill="url(#yFlank)" d="M650 342L879 318Q913 328 912 359L895 439L641 471Z"/>
  <path fill="#e9f0f7" d="M603 320L912 284L947 281Q906 315 790 319L631 345Z"/>
  <path fill="#f8faff" d="M640 342L790 321L914 313L812 327Z"/>
  <path fill="#9cadbf" d="M899 316L996 293L972 307L922 325L914 338Z"/>
  <path fill="#d4c9b6" d="M655 448Q729 416 824 414L735 427Z" opacity=".58"/>
  <path fill="#fff0d7" d="M660 457Q784 416 878 416L848 425Z"/>
  <path fill="#373b48" d="M639 466L898 437L897 464L638 493Z"/>
  <path fill="#181f2b" d="M630 487L904 455L898 473L631 502Z"/>
  <path stroke="#a6b2c1" stroke-width="2" d="M640 485L898 455"/>

  <!-- Panoramic glass and A-pillar -->
  <path fill="url(#ySky)" stroke="#222d3e" stroke-width="3" d="M358 285C477 193 519 180 756 189C686 198 632 285 586 291Z"/>
  <path fill="#b6cedd" opacity=".52" d="M374 282Q450 224 508 210L453 272L473 262L453 284ZM452 284L543 204L584 199L530 244L552 231L502 285Z"/>
  <path fill="#d7e6ee" d="M396 261Q506 173 730 189Q508 184 396 261Z"/>
  <path fill="#202f42" opacity=".83" d="M455 284Q480 264 514 277L547 278L555 250Q589 232 596 262L610 273L589 288Z"/>
  <path fill="#dce7f3" d="M592 296Q688 216 714 214Q675 245 613 306L578 313Z"/>
  <path fill="#192333" d="M612 311C674 232 730 195 790 196Q876 196 952 254Q968 272 927 279Q812 298 612 311Z"/>
  <path fill="url(#ySideGlass)" d="M626 304C699 220 744 201 789 203Q866 202 945 255Q955 268 922 272Q816 289 626 304Z"/>
  <path fill="#8aa7bf" opacity=".5" d="M631 302Q701 224 746 213L695 293ZM704 295L757 209L773 205L719 295ZM868 217L890 224L850 281L837 282Z"/>
  <path fill="#1e2c3d" d="M713 294Q716 261 745 257L749 239Q779 223 783 254L796 268L799 292ZM842 281L853 258L865 254Q869 230 894 242L906 273Z"/>
  <path fill="#141d29" d="M779 201Q796 251 796 296L820 293Q818 235 802 199ZM892 225L899 227L919 277L912 279Z"/>
  <path stroke="#7e8c9d" stroke-width="2" fill="none" d="M619 312Q837 298 924 281Q968 274 959 256"/>
  <path fill="#f9f3df" d="M626 291Q763 113 934 239Q761 105 626 291Z"/>
  <path stroke="#4e5969" stroke-width="1.8" fill="none" d="M646 310Q659 389 642 484M784 189Q807 252 810 297Q820 350 801 429L791 469M925 279L938 299L947 341"/>
  <path fill="#262e3c" d="M751 328L757 321L797 317L793 324ZM884 316L889 309L921 306L917 312Z"/>
  <path stroke="#798797" stroke-width="2" d="M759 323L792 320M890 311L916 309"/>
  <path fill="#1e2837" d="M627 307L648 286L689 301L669 319L654 311Z"/>
  <path fill="url(#quicksilver)" stroke="#344254" stroke-width="3" d="M662 304Q668 268 699 269Q730 269 733 285L734 297L722 303Z"/>
  <path fill="#fdf8e6" d="M672 283Q686 263 725 276L695 274Z"/>
  <path fill="#182433" d="M662 300L734 295Q731 304 706 304L661 306Z"/>
  <path fill="#293645" d="M619 343L642 340L629 354Z"/>
  <circle cx="630" cy="346" r="3" fill="#121b27"/>
  <path fill="#8a2d34" stroke="#414151" stroke-width="2" d="M1005 297L1006 328L982 325Z"/>
  <path stroke="#fe8163" stroke-width="3" d="M1002 309L992 319L1003 320"/>
  <path fill="#414855" d="M996 422L1011 411L1001 439L993 451Z"/>

  <!-- Juniper light bar above the separate low beam modules -->
  ${wipers}
  <path fill="url(#yHood)" stroke="#68788d" stroke-width="1.8" d="M209 352Q245 309 358 284Q493 283 590 291L579 313Q431 326 353 361Z"/>
  <path fill="#fff7e5" d="M226 339Q282 300 370 285L324 299L298 304L274 317Z"/>
  <path fill="#ecf4fa" opacity=".73" d="M250 333L361 290L521 292L377 299Z"/>
  <path fill="#889ab0" d="M374 352Q479 312 587 292L578 312Q463 324 374 352Z"/>
  <path fill="none" stroke="#fffcf4" stroke-width="3" d="M397 342Q488 309 578 295"/>
  <path fill="url(#yFascia)" d="M207 353L362 363L493 345L471 412L454 465L382 476L194 455L198 379Z"/>
  <path fill="#7b8da5" d="M205 359L357 368L473 354L455 361L368 376L207 369Z"/>
  <path fill="#202a38" d="M209 349L226 353L351 359L499 335L484 351L363 367L216 360L203 356Z"/>
  <path class="led" fill="#effaff" stroke="#fff" stroke-width="1.6" d="M208 352L224 355L351 361L494 338L481 347L358 364L215 358Z"/>
  <path fill="#2a3444" d="M201 375L215 380L203 390ZM407 387L483 373L476 393L433 395Z"/>
  <path class="led" fill="#dfebf4" d="M417 387L479 376L469 385L442 390Z"/>
  <path stroke="#ffb772" stroke-width="3" d="M425 390L437 390"/>
  <path fill="#535f71" d="M477 389L459 458L391 466L448 453Z"/>
  <path fill="#edf3f6" d="M198 411L346 421Q367 423 392 413L462 398L416 419L357 431L199 421Z"/>
  <path fill="#202735" d="M195 457L212 431L354 441Q366 442 384 478Q250 471 195 457Z"/>
  <path stroke="#424e5d" stroke-width="3" d="M220 440L355 450M215 448L363 459M210 455L368 467"/>
  <path fill="#29313e" d="M192 457Q292 477 489 486L488 515Q301 504 208 475L192 465Z"/>
  <path fill="#e3eaf3" d="M194 460Q303 480 457 484Q256 479 194 460Z"/>
  <path stroke="#303844" stroke-width="10" fill="none" d="M488 511C503 314 661 314 635 494M896 466C912 328 997 313 995 446"/>
  <path fill="none" stroke="#fbf3e3" stroke-width="3" d="M504 415C537 328 618 327 642 402M913 376Q949 316 991 374"/>
  <path stroke="#647384" fill="none" stroke-width="1.8" d="M499 335Q534 332 557 356M580 313L645 310"/>
</svg>`
}
