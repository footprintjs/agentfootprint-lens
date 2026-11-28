# Local Chromium comparison check

In the approved browser window, serve the exact candidate with the repository's Vite dependency on loopback. Open `/test/compat-browser/nl2/`. The host uses the normal saved Lens entry and only the synthetic test recordings. **Read fixture call log** snapshots the reader call list in the page. **Shared cursor** displays the host's exact held address.

- Before opening comparison, capture one root read, zero child reads and a null cursor. Use Tab and Enter to open comparison. Check both distinct responses, usage and the initial cursor, then capture the two exact member and nested response reads. Any further slot read must be in the matching branch and recorded holder.
- Use Enter on each **Open recorded response** in the same open panel. Amber must land at `amber/sf-llm-call/call-llm#17`, local index 5, path `[amber#1, amber/sf-llm-call#5]`. Cobalt must land at `cobalt/sf-llm-call/call-llm#18`, local index 5, path `[cobalt#3, cobalt/sf-llm-call#7]`. Close and confirm focus return, unchanged address and no Pin or Diff controls. Check a wide viewport and a narrow stacked viewport.
- Repeat with `?withhold=amber` and `?withhold=cobalt`. One side shows fixed unavailability, no tokens and no navigation. The other still opens its exact response. The withheld side must not trigger nested reads.
- Open `?recording=ordinary` and `?recording=repeat`. Both keep ordinary replay controls and have no comparison entry or initial child read. The focused React tests cover delayed reader replies, exact wrong-visit refusal, and an intervening cursor move.
