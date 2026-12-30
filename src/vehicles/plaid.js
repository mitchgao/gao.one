export function plaid({ wheels, petals, wipers }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="180 164 888 394" stroke-linejoin="round" stroke-linecap="round">
  <defs>
    <linearGradient id="lunar" x2=".065" y2="1">
      <stop stop-color="#8796ac"/><stop offset=".23" stop-color="#d0ddea"/>
      <stop offset=".41" stop-color="#fff8e8"/><stop offset=".53" stop-color="#cdd8e5"/>
      <stop offset=".62" stop-color="#acbacb"/><stop offset=".83" stop-color="#8f959f"/>
      <stop offset=".92" stop-color="#ced0d5"/><stop offset="1" stop-color="#687281"/>
    </linearGradient>
    <linearGradient id="xGlass" x2=".38" y2="1">
      <stop stop-color="#162333"/><stop offset=".64" stop-color="#384a60"/><stop offset="1" stop-color="#637888"/>
    </linearGradient>
    <linearGradient id="xSky" x2=".25" y2="1">
      <stop stop-color="#273448"/><stop offset=".19" stop-color="#91a9c0"/>
      <stop offset=".56" stop-color="#516b85"/><stop offset="1" stop-color="#25384e"/>
    </linearGradient>
    <linearGradient id="xHood" x1=".35" y1="0" x2=".39" y2="1">
      <stop stop-color="#e5eff6"/><stop offset=".38" stop-color="#dae5f0"/>
      <stop offset=".81" stop-color="#9eafc4"/><stop offset="1" stop-color="#92a1b6"/>
    </linearGradient>
    <linearGradient id="xNose">
      <stop stop-color="#fff2d7"/><stop offset=".12" stop-color="#c4ccd5"/>
      <stop offset=".48" stop-color="#a7b1be"/><stop offset=".79" stop-color="#cdd7e2"/><stop offset="1" stop-color="#b1bfce"/>
    </linearGradient>
    <linearGradient id="xDoors" gradientUnits="userSpaceOnUse" x1="830" y1="315" x2="845" y2="463">
      <stop stop-color="#dce6f0"/><stop offset=".08" stop-color="#a7b5c6"/>
      <stop offset=".54" stop-color="#78879c"/><stop offset=".7" stop-color="#727c8c"/>
      <stop offset=".89" stop-color="#d4cec3"/><stop offset="1" stop-color="#505765"/>
    </linearGradient>
    <linearGradient id="xRim" x2=".35" y2="1">
      <stop stop-color="#777f8d"/><stop offset=".45" stop-color="#323641"/>
      <stop offset=".7" stop-color="#555765"/><stop offset="1" stop-color="#272731"/>
    </linearGradient>
    <radialGradient id="xTire">
      <stop offset=".76" stop-color="#1d1e27"/><stop offset=".87" stop-color="#373844"/><stop offset="1" stop-color="#1a1c25"/>
    </radialGradient>
    <radialGradient id="xBeam">
      <stop stop-color="white"/>
      <stop offset=".23" stop-color="#e7faff" stop-opacity=".92"/>
      <stop offset=".52" stop-color="#a5e4ff" stop-opacity=".48"/>
      <stop offset="1" stop-color="#85ceff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="xTailGlow">
      <stop stop-color="#ff5946" stop-opacity=".9"/>
      <stop offset="1" stop-color="#ff4735" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="xShadow">
      <stop stop-color="#141228" stop-opacity=".94"/><stop offset=".65" stop-color="#241f37" stop-opacity=".78"/><stop offset="1" stop-color="#31223b" stop-opacity="0"/>
    </radialGradient>
    <g id="xSpoke">
      <path fill="url(#xRim)" stroke="#181b24" stroke-width="1.6" d="M-12-12L-21-72L-11-74L1-34L13-75L24-72L11-14Z"/>
      <path fill="#8b909c" d="M-20-71L-14-72L-5-26L-10-20ZM3-31L15-74L18-73L5-23Z"/>
      <path fill="#242632" d="M-4-30L0-25L7-31L1-17Z"/>
    </g>
    <g id="xWheel">
      <circle r="93" fill="url(#xTire)" stroke="#181922" stroke-width="2"/>
      <circle r="81" fill="#10141e" stroke="#4e525e" stroke-width="2"/>
      <circle r="76" fill="#161922" stroke="#848792" stroke-width="2"/>
      <circle r="55" fill="#484853" stroke="#31323e" stroke-width="3"/>
      <circle r="47" fill="#292a32" stroke="#646371"/>
      <path fill="#bd3027" d="M37-32Q52-35 56-19L55 21Q49 33 36 28L32 12V-19Z"/>
      <path fill="none" stroke="#ff7558" stroke-width="2" d="M42-29L48-26L50-13"/>
      <g class="spokes">${petals}</g>
      <circle r="18" fill="#282a34" stroke="#626470" stroke-width="2"/>
      <circle r="13" fill="#343540"/>
      <path fill="#c0c6cf" d="M-8-5Q0-8 8-5L3-3L0 9L-2-3Z"/>
    </g>
    <!-- Wheel centres, canopy and belt line share a single three-quarter perspective. -->
    <path id="xBody" d="M192 461L198 451Q196 406 201 383L210 359L231 324Q278 292 374 274C479 201 517 171 717 173C858 171 910 173 1007 254Q1029 274 1042 279Q1054 286 1055 313L1056 375Q1062 413 1045 443L1036 450C1044 313 954 325 943 467L674 498C696 319 531 309 518 513Q341 508 215 476Q196 472 192 461Z"/>
    <path id="xDoor" d="M822 177Q889 178 946 208L974 269Q989 278 990 291L995 339Q954 340 937 439L924 454L835 464Q845 442 841 421C851 366 858 329 846 290Q837 221 822 177Z"/>
    <clipPath id="doorClip"><use href="#xDoor"/></clipPath>
    <g id="xPaint">
      <use href="#xBody" fill="url(#lunar)" stroke="#414754" stroke-width="3"/>
      <path fill="url(#xDoors)" d="M683 337Q824 319 936 314Q956 323 949 379L936 445L678 473Q686 419 683 337Z"/>
      <path fill="#e6d9bd" opacity=".55" d="M687 442L772 412L840 406L771 420Z"/>
      <path fill="#faf3df" d="M695 454Q876 400 921 418L904 424Z"/>
      <path fill="#f3f7fc" d="M636 318Q687 298 780 294L973 270Q951 296 887 307L667 333Z"/>
      <path fill="#fbfbf4" d="M676 336L854 318L944 314L793 326Z"/>
      <path fill="#c7d2e0" d="M939 311L1039 286L1022 305L973 315L957 340Z"/>
      <path fill="#e6eaf1" d="M935 413Q967 301 1021 351Q999 318 969 334Z"/>
      <path fill="#1b2532" d="M648 301C697 228 763 183 821 186Q916 186 986 242Q1008 265 962 274Q853 289 648 301Z"/>
      <path fill="url(#xGlass)" d="M660 295C722 217 777 189 819 193Q897 191 980 244Q998 258 967 266Q849 283 660 295Z"/>
      <path fill="#8aa7bd" opacity=".55" d="M665 293Q724 221 783 201L730 285ZM738 286L787 200L803 197L761 257L779 242L756 286ZM896 205L918 212L881 273L865 276Z"/>
      <path fill="#202c3c" d="M748 284Q749 253 773 249L781 230Q811 214 813 243L810 251Q825 252 829 283ZM884 276L894 253L908 250Q910 230 931 235L942 269Z"/>
      <path fill="#141d28" d="M818 190Q831 244 831 287L857 285Q855 238 840 189ZM929 214L934 216L947 273L942 275ZM948 221L952 225L971 269L968 270Z"/>
      <path stroke="#828e9c" fill="none" stroke-width="2" d="M656 302Q913 286 968 272Q1006 266 994 245"/>
      <path fill="#fff5df" d="M647 296C738 156 873 160 983 236Q810 105 647 296Z"/>
      <path fill="#303541" d="M677 468L937 437L935 462L674 493Z"/>
      <path fill="#171f2c" d="M671 486L943 453L940 473L665 502Z"/>
      <path stroke="#bec5cc" stroke-width="2" d="M681 485L940 454"/>
      <path fill="none" stroke="#5b6677" stroke-width="1.8" d="M680 301Q690 393 677 483M822 177Q838 229 846 290C858 329 851 366 841 421Q845 442 835 464M974 269Q989 278 990 291L995 339"/>
      <path fill="#2a3340" d="M822 315L826 306L878 302Q877 310 873 310Z"/>
      <path stroke="#77818b" stroke-width="2" d="M829 308L875 304"/>
      <path stroke="#d8e3ec" stroke-width="2" d="M850 304L852 313"/>
    </g>
  </defs>

  <ellipse cx="622" cy="491" rx="477" ry="65" fill="url(#xShadow)" transform="rotate(-3 622 491)"/>
  <ellipse cx="579" cy="541" rx="134" ry="18" fill="url(#xShadow)"/>
  <ellipse cx="976" cy="499" rx="95" ry="13" fill="url(#xShadow)"/>
  <g id="far"/>
  <path fill="#11141c" d="M217 457L251 484Q272 516 356 500L513 510Q534 554 603 548L660 501L914 470Q936 510 992 503L1044 449L1035 320L701 310L523 324Z"/>
  ${wheels}
  <use href="#xPaint"/>

  <!-- Windscreen, hood and the two levels of the front fascia. -->
  <path fill="url(#xSky)" stroke="#222e3f" stroke-width="3" d="M376 275C482 199 529 166 792 176C713 185 667 276 618 282Z"/>
  <path fill="#bcd4e0" opacity=".5" d="M392 272Q456 225 526 201L480 253L515 227L466 272ZM483 272L565 192L611 187L555 231L584 218L524 274Z"/>
  <path fill="#c7dae4" d="M417 251Q536 151 782 177Q544 166 417 251Z"/>
  <path fill="#253446" opacity=".7" d="M481 275Q499 252 550 268L574 268L583 249Q588 218 621 233L626 251L645 260L616 279Z"/>
  <path fill="#e3edf6" d="M635 284Q715 206 745 201Q703 234 651 296L613 305Z"/>
  ${wipers}
  <path fill="url(#xHood)" stroke="#68798d" stroke-width="1.7" d="M215 358L231 324Q279 292 375 274Q539 273 620 282L610 304Q461 318 348 370Q247 358 215 358Z"/>
  <path fill="#fff8e8" d="M234 325Q305 283 391 276L348 289L310 296L283 311Z"/>
  <path fill="#f7faff" d="M257 327L368 280L555 282L380 290Z" opacity=".67"/>
  <path fill="#879bb2" d="M382 355Q494 300 618 283L608 303Q472 315 382 355Z"/>
  <path stroke="#fffef4" stroke-width="3" fill="none" d="M411 340Q510 302 606 285"/>
  <path fill="url(#xNose)" d="M210 360Q289 370 351 371L376 358L431 382L514 374L479 421L385 440Q266 431 201 417Q196 390 210 360Z"/>
  <path fill="#e8edf3" d="M203 404Q268 423 376 416L485 409L389 429Q366 438 326 433L207 421Z"/>
  <path fill="#8797ac" opacity=".64" d="M350 371L382 364Q396 381 474 376L450 388L380 390Z"/>
  <path fill="#222c39" d="M209 360Q215 338 232 323L223 349Z"/>
  <path id="xFarLed" fill="#fff8cf" d="M210 361Q216 340 228 330L221 349Z"/>
  <path fill="#151e2d" stroke="#404858" stroke-width="2" d="M214 363Q218 354 232 354Q303 353 347 369L349 372L282 371L270 386L259 370Z"/>
  <path fill="#788391" d="M218 360L252 361L259 365ZM284 363L333 369L285 368Z"/>
  <path fill="#eef4f5" d="M260 359Q271 356 281 361L277 364L273 363L270 379L268 362L264 363Z"/>
  <path fill="#182330" stroke="#414e62" stroke-width="3" d="M375 357Q432 338 490 335Q518 331 539 336Q521 365 498 369L410 373Q396 373 375 357Z"/>
  <path fill="#6d839d" d="M392 356Q434 342 492 337L477 344Z"/>
  <path fill="#344052" d="M409 356L486 346L511 338L489 360L424 364Z"/>
  <path stroke="#91a2b6" stroke-width="3" d="M443 354L460 352M469 352L481 350"/>
  <path id="xNearLed" class="led" fill="#fffef2" stroke="#e0f6ff" stroke-width="2" d="M380 357Q397 366 410 366L465 364Q496 364 514 337L535 337Q518 364 497 367L410 372Q396 372 380 357Z"/>
  <path fill="#3a4351" d="M197 450L210 458Q349 490 519 487L517 516Q350 506 212 476L192 464Z"/>
  <path fill="#202836" d="M204 460Q201 430 211 430Q259 441 344 442Q366 444 387 484Q274 476 204 460Z"/>
  <path fill="none" stroke="#434d5c" stroke-width="3" d="M221 443L350 455M218 451L360 465M231 461L365 474"/>
  <path fill="#fff4db" d="M191 461Q223 475 384 484Q204 480 191 461Z"/>
  <path fill="#222b39" d="M387 432Q408 417 484 415Q472 471 455 475Q468 468 478 430Z"/>
  <path fill="#f8ecce" d="M410 426L479 418L473 424Z"/>
  <path fill="#eaf3ff" d="M378 482Q456 478 470 462L461 475L447 481Z"/>
  <path fill="none" stroke="#333946" stroke-width="9" d="M514 511C529 312 697 300 672 494M939 463C957 309 1046 318 1039 444"/>
  <path fill="none" stroke="#fff9e7" stroke-width="3" d="M528 413C565 317 654 330 677 395M957 373Q990 303 1033 362"/>
  <path d="M490 334Q543 327 581 355M610 304L683 299M649 334L709 328" fill="none" stroke="#667284" stroke-width="1.5"/>
  <path fill="#25303e" d="M650 334L678 331L661 347Z"/>
  <circle fill="#101523" cx="662" cy="338" r="4"/>
  <path fill="#922c33" stroke="#45404a" stroke-width="2" d="M1053 301L1055 325L1032 325Z"/>
  <path stroke="#ff8a63" stroke-width="3" d="M1051 312L1042 319L1052 318"/>
  <path fill="#4d5562" d="M1041 423L1056 407L1048 439L1038 450Z"/>
  <path fill="#192333" d="M665 296L684 273L703 277L720 297L707 314Q697 313 691 299Z"/>
  <path fill="url(#lunar)" stroke="#364052" stroke-width="3" d="M695 296Q704 259 724 262Q762 261 766 273L770 289L757 294Z"/>
  <path fill="#f9f2e1" d="M704 278Q717 253 759 268L726 267Z"/>
  <path fill="#1d2635" d="M696 290L770 286Q772 294 747 295L694 297Z"/>

  <g id="xLights" opacity="0" fill="url(#xBeam)">
    <ellipse cx="218" cy="347" rx="59" ry="45"/>
    <ellipse cx="457" cy="354" rx="131" ry="66" transform="rotate(-6 457 354)"/>
    <ellipse cx="457" cy="354" rx="146" ry="11" opacity=".65"/>
    <ellipse cx="453" cy="423" rx="61" ry="19" opacity=".58"/>
    <g stroke="white" stroke-width="3">
      <use href="#xFarLed"/>
      <use href="#xNearLed"/>
      <path d="M440 354L461 352M469 352L483 350M422 426L475 421"/>
    </g>
    <ellipse cx="1049" cy="316" rx="38" ry="28" fill="url(#xTailGlow)"/>
    <path stroke="#ffb095" stroke-width="4" d="M1051 312L1042 319L1052 318"/>
  </g>

  <g id="cabin" clip-path="url(#doorClip)">
    <use href="#xDoor" fill="#151c28" stroke="#494e58" stroke-width="12"/>
    <path fill="#090e17" d="M838 198Q925 198 946 228L978 300L974 340L930 391L913 440L820 447Z"/>
    <path fill="#404859" d="M848 212L898 221L933 285L856 292Z"/>
    <path fill="#697a8c" d="M845 222L876 225L870 269L854 285Z"/>
    <path fill="#262b35" d="M844 403L883 389L932 290Q951 259 967 296L958 340L923 409L887 422Z"/>
    <path fill="#acb5c2" d="M834 385L865 366L900 275Q909 248 938 257L954 271L910 391L880 403L838 399Z"/>
    <path fill="#e4e8e9" d="M834 381L866 368L907 376L937 297L941 266L953 273L915 386L879 392Z"/>
    <path fill="#77869e" d="M876 354L893 312L919 318L902 365Z"/>
    <path fill="#cad1db" stroke="#525d72" stroke-width="2" d="M900 267L902 245Q905 229 925 237L932 247L928 273Q917 288 900 267Z"/>
    <path stroke="#333946" stroke-width="7" d="M940 275L892 372"/>
    <path fill="#050a12" d="M833 397L893 402L913 393L903 419L847 424Z"/>
    <path fill="none" stroke="#c5ced9" stroke-width="4" d="M850 449L912 443Q924 442 935 401Q952 346 979 335L973 286M838 185L916 199"/>
  </g>
  <!-- Use the same paint coordinates on the moving door and fixed body. -->
  <defs>
    <linearGradient id="xWing" x2=".05" y2="1">
      <stop stop-color="#9caebe"/><stop offset=".2" stop-color="#404756"/>
      <stop offset=".6" stop-color="#242d3e"/><stop offset="1" stop-color="#10141e"/>
    </linearGradient>
    <g id="outerDoor">
      <g class="panel">
        <g transform="translate(-822 -177)">
          <use href="#xPaint" clip-path="url(#doorClip)"/>
          <use href="#xDoor" stroke="#394353" stroke-width="2" fill="none"/>
        </g>
        <g class="liner">
          <use href="#xDoor" transform="translate(-822 -177)" fill="#161d29" stroke="#0e1420" stroke-width="6"/>
          <path fill="#364152" d="M23 24L115 43L145 87L39 107Z"/>
          <path fill="#536275" d="M31 28L73 37L44 98Z"/>
          <path fill="#2f3542" d="M40 129L157 114L161 156Q118 173 104 247L35 253Z"/>
          <path fill="#101621" d="M51 163L138 146L98 220L46 234Z"/>
          <path fill="none" stroke="#aaaeba" stroke-width="5" d="M37 132L125 122M52 160L82 154"/>
        </g>
      </g>
      <path class="edge" stroke="#131926" stroke-width="6" fill="url(#xWing)"/>
      <path class="trim" stroke="#bbc7d2" stroke-width="4" fill="none"/>
      <circle class="pivot" r="6" fill="#bdc9d1" stroke="#121722" stroke-width="4"/>
    </g>
  </defs>
  <g id="near"/>
</svg>`
}
