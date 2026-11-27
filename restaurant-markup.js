// Static markup of the Restaurant tracker (header, settings, tabs and panel).
export default `<header><div class="wrap top">
  <div><h1>StayMetric Restaurant Tracker</h1><p>Daily sales and forecast, recipe costing, menu profitability, inventory, labor and budget in one place. Type in the yellow cells and everything updates.</p></div>
  <div class="btns"><button class="btn" id="ex" type="button">Load example</button><button class="btn" id="clear" type="button">Clear all numbers</button></div>
</div></header>

<main class="wrap">
  <div class="set">
    <label>Month<input id="ym" type="month"></label>
    <label>Currency<input id="cur" type="text" maxlength="4"></label>
    <label>Target food cost %<input id="t-food" type="number" min="0" step="any" inputmode="decimal"></label>
    <label>Target labor %<input id="t-labor" type="number" min="0" step="any" inputmode="decimal"></label>
  </div>
  <div class="tabs" id="tabs" role="tablist"></div>
  <section class="panel" id="panel"></section>
</main>`;
