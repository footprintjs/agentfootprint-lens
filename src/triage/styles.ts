// The optional triage entry owns its styles. Importing it never touches the DOM.
export const triageStyles = `
/* The host sets the mode on this figure. Its controls, evidence and findings switch together. */
.lens-triage { container-type:inline-size; margin:0 0 22px; width:100%; min-width:0; }
:where(.lens-triage) .nt-paper {
  color-scheme:light;
  --nt-font-sans:system-ui,sans-serif; --nt-font-mono:ui-monospace,monospace;
  --nt-ink:#25221f; --nt-dim:#6a6259; --nt-rule:#cfc5b5;
  --nt-paper:#faf6ee; --nt-card:#fffdf7; --nt-hover:#ece5d6;
  --nt-badge:#fdf8ed; --nt-seed:#855011; --nt-focus:#5744ba;
  --nt-request:#9a4708; --nt-response:#106040; --nt-grid:#a2784320;
  --nt-choice:#eee8ff; --nt-outline:#6851a3; --nt-label:#faf6eedb;
  --nt-checking-bg:#fff1c9; --nt-checking-rule:#d7b35c; --nt-checking:#7c4c02;
  --nt-missing-bg:#fff5f1; --nt-missing-rule:#d6abad; --nt-missing:#a12f30;
  --nt-mapped-bg:#e6edf6; --nt-mapped-rule:#9cb4cd; --nt-mapped:#255077;
  --nt-measured-bg:#e4f2db; --nt-measured-rule:#84ab77; --nt-measured:#0f6138;
  --nt-dash:#837a6d; --nt-outbound:#a84b07; --nt-inbound:#18633c;
  --nt-finding:#fffcf6; --nt-finding-rule:#ccc0a9; --nt-stripe:#6c4d9d;
  --nt-caption:#65418b; --nt-pressed:white;
}
.lens-triage[data-theme=dark] > .nt-paper {
  color-scheme:dark;
  --nt-ink:#edf1f6; --nt-dim:#b7c1d0; --nt-rule:#505b6c;
  --nt-paper:#1e242e; --nt-card:#2b3341; --nt-hover:#38445a;
  --nt-badge:#19202b; --nt-seed:#ffce8d; --nt-focus:#bbcbff;
  --nt-request:#ffb977; --nt-response:#84dcb3; --nt-grid:#a5bcde20;
  --nt-choice:#343e5d; --nt-outline:#abbaff; --nt-label:#1e242edb;
  --nt-checking-bg:#473719; --nt-checking-rule:#a67f32; --nt-checking:#ffda83;
  --nt-missing-bg:#412c32; --nt-missing-rule:#83525d; --nt-missing:#ffadb1;
  --nt-mapped-bg:#223950; --nt-mapped-rule:#496c8c; --nt-mapped:#9ed2ff;
  --nt-measured-bg:#1c3b32; --nt-measured-rule:#427d65; --nt-measured:#83e3b2;
  --nt-dash:#a3adbd; --nt-outbound:#ffb977; --nt-inbound:#84dcb3;
  --nt-finding:#292e3e; --nt-finding-rule:#4b536c; --nt-stripe:#b8a3f6;
  --nt-caption:#cfbdff; --nt-pressed:#19202b;
}
:where(.lens-triage) .nt-paper { color:var(--nt-ink);
  background:var(--nt-paper); border:1px solid var(--nt-rule); border-radius:14px; overflow:hidden;
  font:14px/1.45 var(--nt-font-sans); padding:clamp(10px,2cqw,23px); overflow-wrap:anywhere; }
:where(.lens-triage) .nt-paper * {box-sizing:border-box}
:where(.lens-triage) .nt-paper button {color:inherit; font:inherit; cursor:pointer; border:1px solid var(--nt-rule); border-radius:7px;
  background:var(--nt-card); font-size:12px; font-weight:600; line-height:1.3; padding:6px 10px; transition:background .2s}
:where(.lens-triage) .nt-paper button:focus-visible {outline:3px solid var(--nt-focus);outline-offset:1px}
:where(.lens-triage) .nt-paper button:disabled {opacity:.42;cursor:default}
:where(.lens-triage) .nt-paper button:hover:not(:disabled) {background:var(--nt-hover)}
:where(.lens-triage) .nt-paper button[aria-pressed=true]:not([data-hop]) {color:var(--nt-pressed);background:var(--nt-ink);border-color:var(--nt-ink)}
:where(.lens-triage) .nt-toolbar,:where(.lens-triage) .nt-controls,:where(.lens-triage) .nt-key {display:flex;align-items:center;flex-wrap:wrap;gap:6px}
:where(.lens-triage) .nt-toolbar strong,:where(.lens-triage) .nt-seed,:where(.lens-triage) .nt-finding small {font:700 12px/1.3 var(--nt-font-mono);letter-spacing:.04em;text-transform:uppercase}
:where(.lens-triage) .nt-toolbar strong {padding:6px 11px; border-radius:5px;color:var(--nt-badge);background:var(--nt-ink)}
:where(.lens-triage) .nt-seed {color:var(--nt-seed);font-size:11px;padding:4px;}
:where(.lens-triage) .nt-spacer {flex:auto}
:where(.lens-triage) .nt-paper h2 {font:750 clamp(19px,3.2cqw,32px)/1.24 var(--nt-font-mono); margin:16px 0 4px;letter-spacing:-.05em; color:inherit}
:where(.lens-triage) .nt-paper h2 span {font-weight:500;color:var(--nt-dim)}
:where(.lens-triage) .nt-key,:where(.lens-triage) .nt-window,:where(.lens-triage) .nt-controls {color:var(--nt-dim); font-size:12px;font-variant-numeric:tabular-nums}
:where(.lens-triage) .nt-key {margin:12px 0 6px;column-gap:14px;font-weight:600}
:where(.lens-triage) .nt-key span:first-child {color:var(--nt-request)}
:where(.lens-triage) .nt-key span:nth-child(2) {color:var(--nt-response)}
:where(.lens-triage) .nt-hops {display:grid;grid-template-columns:repeat(var(--wide),minmax(0,1fr)); padding:12px 0;gap:22px 4px;
  background:repeating-linear-gradient(27deg,transparent 0px 15px,var(--nt-grid) 15px 16px),repeating-linear-gradient(-27deg,transparent 0px 15px,var(--nt-grid) 15px 16px)}
:where(.lens-triage) .nt-hops button[data-hop] {grid-area:var(--cell);position:relative;display:flex;flex-direction:column;padding:0;background:none;
  border:none;align-items:stretch;border-radius:7px; min-width:0;font-size:clamp(11px,1.37cqw,17px)}
:where(.lens-triage) .nt-hops button[data-hop]:hover:not(:disabled),:where(.lens-triage) .nt-hops button[data-hop][aria-pressed=true] {background:var(--nt-choice);outline:2px solid var(--nt-outline)}
:where(.lens-triage) .nt-hops strong {background:var(--nt-label);font-weight:700;padding:4px 0}
:where(.lens-triage) .nt-device {position:relative; display:flex;align-items:center;justify-content:center;width:100%;height:clamp(64px,9cqw,124px)}
:where(.lens-triage) .nt-device svg {height:100%;max-width:100%;width:100%}
:where(.lens-triage) .nt-hops [data-state=pending] .nt-device,:where(.lens-triage) .nt-hops [data-state=checking] .nt-device,:where(.lens-triage) .nt-hops [data-state=refused] .nt-device,:where(.lens-triage) .nt-hops [data-state=failed] .nt-device,:where(.lens-triage) .nt-hops [data-state=missing]:not([data-mapped]) .nt-device {filter:grayscale(1);opacity:.56}
:where(.lens-triage) .nt-paper .nt-hops button:disabled {opacity:1}
:where(.lens-triage) .nt-hops strong {display:flex;align-items:center;justify-content:center;min-height:2.5em}
:where(.lens-triage) .nt-hops [data-state=checking] .nt-measure {background:var(--nt-checking-bg);border-color:var(--nt-checking-rule)}
:where(.lens-triage) .nt-hops [data-state=checking] b {color:var(--nt-checking)}
:where(.lens-triage) .nt-hops [data-state=checking] .nt-device {outline:2px solid var(--nt-checking-rule);outline-offset:-2px;border-radius:8px;opacity:1}
:where(.lens-triage) .nt-hops [data-state=checked] .nt-measure {background:var(--nt-mapped-bg);border-color:var(--nt-mapped-rule)}
:where(.lens-triage) .nt-hops [data-state=checked] b {color:var(--nt-mapped)}
:where(.lens-triage) .nt-hops [data-state=attention] .nt-measure {background:var(--nt-missing-bg);border-color:var(--nt-missing-rule)}
:where(.lens-triage) .nt-hops [data-state=missing] .nt-measure {background:var(--nt-missing-bg);border-color:var(--nt-missing-rule)}
:where(.lens-triage) .nt-hops [data-mapped] .nt-measure,:where(.lens-triage) .nt-hops [data-state=mapped] .nt-measure {background:var(--nt-mapped-bg);border-color:var(--nt-mapped-rule)}
:where(.lens-triage) .nt-sr {position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
:where(.lens-triage) .nt-measure {display:flex;flex:1;flex-direction:column;justify-content:center;gap:4px;margin-top:6px;padding:8px 1px;
  border-radius:7px; background:var(--nt-card);border:1px solid var(--nt-rule)}
:where(.lens-triage) .nt-measure small {font-size:clamp(10px,1.1cqw,13px);font-weight:500;}
:where(.lens-triage) .nt-measure b {line-height:1.4;font-size:clamp(10px,1.22cqw,15px);font-variant-numeric:tabular-nums;color:var(--nt-missing)}
:where(.lens-triage) .nt-hops [data-state=pending] b {color:var(--nt-dim)}
:where(.lens-triage) .nt-hops [data-state=measured] .nt-measure {background:var(--nt-measured-bg);border-color:var(--nt-measured-rule)}
:where(.lens-triage) .nt-hops [data-state=measured] b {color:var(--nt-measured)}
:where(.lens-triage) .nt-hops [data-state=mapped] b:not(.nt-absent) {color:var(--nt-mapped)}

:where(.lens-triage) .nt-link {position:absolute;pointer-events:none;z-index:1;width:32%;height:21px;top:calc(1.25em + clamp(32px,4.5cqw,62px) - 10px)}
:where(.lens-triage) .nt-link::before,:where(.lens-triage) .nt-link::after {content:'';position:absolute;left:0;width:100%;top:50%;border-top:2px dashed var(--nt-dash)}
:where(.lens-triage) .nt-link::after {display:none}
:where(.lens-triage) .nt-link[data-confirmed=true]::before,:where(.lens-triage) .nt-link[data-confirmed=true]::after {display:block;border:none;height:9px;top:0;
 background:var(--nt-outbound);clip-path:polygon(0 39%,65% 39%,65% 0,100% 50%,65% 100%,65% 61%,0 61%)}
:where(.lens-triage) .nt-link[data-confirmed=true]::after {transform:rotate(180deg);top:12px;background:var(--nt-inbound)}
:where(.lens-triage) .nt-edges {display:flex;flex-wrap:wrap;gap:8px;padding:0;font-size:12px;list-style:none}
:where(.lens-triage) .nt-edges li {padding:5px 10px;border-radius:5px;border:1px dashed var(--nt-dim)}
:where(.lens-triage) .nt-edges [data-confirmed=true] {color:var(--nt-inbound);border:1px solid var(--nt-inbound)}
:where(.lens-triage) .nt-controls {margin:10px 0;gap:5px}
:where(.lens-triage) .nt-controls button {color:var(--nt-ink);min-width:30px;}
:where(.lens-triage) .nt-controls button[aria-label] {font-size:17px;padding:3px 9px}
:where(.lens-triage) .nt-controls span {padding-left:3px}
:where(.lens-triage) .nt-finding {padding:13px 16px;background:var(--nt-finding);border:1px solid var(--nt-finding-rule);border-left:5px solid var(--nt-stripe);border-radius:6px;
  font-size:clamp(13px,1.5cqw,16px);line-height:1.45;min-height:106px}
:where(.lens-triage) .nt-finding small {display:block;font-size:11px;color:var(--nt-caption);}
:where(.lens-triage) .nt-finding strong {display:block;margin:5px 0;color:var(--nt-ink);font:700 clamp(16px,2.1cqw,23px)/1.35 var(--nt-font-mono);letter-spacing:-.04em}
@container (width > 710px) {
  :where(.lens-triage) .nt-link[data-wide=right] {left:calc(84% + 2px)}
  :where(.lens-triage) .nt-link[data-wide=left] {right:calc(84% + 2px);transform:scale(-1,1)}
  :where(.lens-triage) .nt-link[data-wide=down] {width:20px;left:calc(50% - 10px);top:calc(100% + 1px);transform:rotate(90deg)}
}
@container (max-width:710px) {
  :where(.lens-triage) .nt-link[data-small=right] {left:calc(84% + 2px)}
  :where(.lens-triage) .nt-link[data-small=left] {right:calc(84% + 2px);transform:scale(-1,1)}
  :where(.lens-triage) .nt-link[data-small=down] {width:20px;left:calc(50% - 10px);top:calc(100% + 1px);transform:rotate(90deg)}
}

@container (max-width:710px) {
  :where(.lens-triage) .nt-hops {grid-template-columns:repeat(var(--small),minmax(0,1fr))}
  :where(.lens-triage) .nt-hops button[data-hop] {font-size:12px;grid-area:var(--compact)}
  :where(.lens-triage) .nt-measure b {font-size:12px}
}
@container (max-width:485px) {
  :where(.lens-triage) .nt-toolbar .nt-spacer {flex-basis:100%;height:0}
  :where(.lens-triage) .nt-key,:where(.lens-triage) .nt-window,:where(.lens-triage) .nt-controls {font-size:11px;}
  :where(.lens-triage) .nt-measure b,:where(.lens-triage) .nt-hops button[data-hop] {font-size:11px}
  :where(.lens-triage) .nt-finding {padding:10px}
  :where(.lens-triage) .nt-controls .nt-spacer,:where(.lens-triage) .nt-controls .nt-spacer+span {display:none}
}

/* Ranks run in the direction of travel. Peers share a rank; each band groups
   consecutive ranks under the same ownership label. */
:where(.lens-triage) .nt-hops.nt-grouped,:where(.lens-triage) .nt-band,:where(.lens-triage) .nt-zone,:where(.lens-triage) .nt-ranks,:where(.lens-triage) .nt-rank { display:flex; min-width:0; gap:3px }
:where(.lens-triage) .nt-hops.nt-grouped { position:relative; background:none; padding:0; margin-top:9px }
:where(.lens-triage) .nt-key:has(+ .nt-grouped) span:first-child { color:var(--nt-inbound) }
:where(.lens-triage) .nt-key:has(+ .nt-grouped) span:nth-child(2) { color:var(--nt-dim) }
:where(.lens-triage) .nt-band,:where(.lens-triage) .nt-zone,:where(.lens-triage) .nt-rank { flex-direction:column }
:where(.lens-triage) .nt-band,:where(.lens-triage) .nt-zone { flex-basis:0 }
:where(.lens-triage) .nt-ranks,:where(.lens-triage) .nt-rank,:where(.lens-triage) .nt-rank button[data-hop] { flex:1; }
:where(.lens-triage) .nt-zone { --tone:var(--nt-rule); border-radius:8px; background:color-mix(in srgb, var(--tone) 12%, var(--nt-card)); gap:0; }
:where(.lens-triage) .nt-zone[data-tone="0"] { --tone:#248ce5 }
:where(.lens-triage) .nt-zone[data-tone="1"] { --tone:#8757dc }
:where(.lens-triage) .nt-zone[data-tone="2"] { --tone:#ea883a }
:where(.lens-triage) .nt-zone[data-tone="3"] { --tone:#14b582 }
:where(.lens-triage) .nt-zone[data-tone="4"] { --tone:#ed6579 }
:where(.lens-triage) .nt-zone-label { background:color-mix(in srgb, var(--tone) 14%, transparent); display:flex;
  min-height:3.2em; align-items:center; justify-content:center; text-align:center;
  font-size:clamp(11px,1.47cqw,17px); font-weight:650; line-height:1.25; border-radius:7px; padding:4px 2px }
:where(.lens-triage) .nt-ranks { padding:6px 2px }
:where(.lens-triage) .nt-rank { justify-content:space-around }
:where(.lens-triage) .nt-rank button[data-hop] { justify-content:center; overflow-wrap:anywhere; text-align:center }
:where(.lens-triage) .nt-rank strong { background:none; padding:2px 0; min-height:2.8em }
:where(.lens-triage) .nt-rank .nt-device { height:clamp(42px,7cqw,108px) }
:where(.lens-triage) .nt-rank .nt-device svg { width:80% }
:where(.lens-triage) .nt-rank .nt-measure { flex:0 1 auto; min-height:3em; gap:1px; padding:4px 1px; margin-top:2px }
:where(.lens-triage) .nt-connections { pointer-events:none; position:absolute; inset:0; width:100%; height:100%; z-index:1; fill:none }
:where(.lens-triage) .nt-connections path { stroke:var(--nt-dash); stroke-width:1.6; stroke-dasharray:3 3 }
:where(.lens-triage) .nt-connections path[data-confirmed=true] { stroke:var(--nt-inbound); stroke-width:2; stroke-dasharray:none }

/* Fold a long path vertically as soon as the panel can't fit each step. */
:where(.lens-triage) .nt-grouped[data-flow=down],:where(.lens-triage) .nt-grouped[data-flow=down] .nt-ranks { flex-direction:column }
:where(.lens-triage) .nt-grouped[data-flow=down] :is(.nt-band,.nt-zone,.nt-rank) { flex-direction:row }
:where(.lens-triage) .nt-grouped[data-flow=down] :is(.nt-band,.nt-rank,.nt-ranks) { flex:auto }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-zone-label { flex:0 0 min(25%,110px); padding:6px }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-ranks { padding:10px 4px; gap:19px }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-rank button[data-hop] { flex:1 1 0; font-size:12px }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-device { height:40px }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-measure { margin:0 }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-band[data-mixed=false] button[data-hop]:only-child {
  display:grid; align-items:center; grid-template-columns:1fr minmax(38px,23%) 1.35fr; gap:3px }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-band[data-mixed=true] .nt-zone { flex-direction:column; gap:2px }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-band[data-mixed=true] .nt-zone-label { flex:auto; min-height:2.4em }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-band[data-mixed=true] .nt-ranks { padding-top:4px }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-band[data-wide=true] .nt-zone-label { flex-basis:19%; padding:2px; }
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-band[data-wide=true] button[data-hop],
:where(.lens-triage) .nt-grouped[data-flow=down] .nt-band[data-wide=true] b { font-size:11px }

/* The cursor marks a read in the result. Measurement colors and values keep
   their original meaning, including missing data and incomplete mappings. */
:where(.lens-triage) .nt-pace {
  display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin:12px 0 6px;
  padding:6px 8px; border-radius:8px; background:var(--nt-card); color:var(--nt-dim);
  font-size:13px; font-weight:600; font-variant-numeric:tabular-nums;
}
:where(.lens-triage) .nt-pace span { display:flex; align-items:center; flex-wrap:wrap; gap:10px; margin-right:auto }
:where(.lens-triage) .nt-pace strong,:where(.lens-triage) .nt-hops button[data-spotlight=current] strong,:where(.lens-triage) .nt-hops button[data-state=checking] strong {
  background:#ffda83; color:#392507; border-radius:6px;
}
:where(.lens-triage) .nt-pace strong { padding:4px 10px; font-size:14px }
:where(.lens-triage) .nt-hops button[data-spotlight=current],:where(.lens-triage) .nt-hops button[data-state=checking] {
  background:var(--nt-checking-bg); box-shadow:0 0 0 2px var(--nt-checking-rule);
}
:where(.lens-triage) .nt-hops button[data-spotlight=current] .nt-device { filter:none; opacity:1 }
:where(.lens-triage) .nt-hops button[data-spotlight=next] .nt-device { filter:grayscale(1); opacity:.48 }
:where(.lens-triage) .nt-hops:has([data-spotlight=current]) button:not([data-spotlight=current]):not([data-spotlight=next])[data-state=missing]:not([data-mapped]) .nt-measure,
:where(.lens-triage) .nt-hops button[data-spotlight=next] .nt-measure { filter:grayscale(1) }
@media (prefers-reduced-motion:no-preference) {
  :where(.lens-triage) .nt-hops .nt-device,:where(.lens-triage) .nt-hops .nt-measure { transition:filter .22s,opacity .22s }
}
`;
