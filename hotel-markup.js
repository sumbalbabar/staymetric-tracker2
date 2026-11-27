// Static markup of the Hotel tracker (header, settings, tabs and panel).
export default `<header><div class="wrap top">
  <div><h1>StayMetric Hotel Tracker</h1><p>Revenue, RevPAR, daily data, booking pickup, forecast, budgets, labor, housekeeping and profit in one place. Type in the yellow cells and every chart updates.</p></div>
  <div class="btns"><button class="btn" id="ex" type="button">Load example</button><button class="btn" id="clear" type="button">Clear all numbers</button></div>
</div></header>

<main class="wrap">
  <div class="set">
    <label>Total rooms<input id="rooms" type="number" min="1" step="1" inputmode="numeric"></label>
    <label>Year<input id="year" type="number" min="2000" max="2100" step="1" inputmode="numeric"></label>
    <label>Currency<input id="cur" type="text" maxlength="4"></label>
    <label>Target RevPAR<input id="t-rp" type="number" min="0" step="any" inputmode="decimal"></label>
    <label>Target food cost %<input id="t-food" type="number" min="0" step="any" inputmode="decimal"></label>
    <label>Target labor %<input id="t-labor" type="number" min="0" step="any" inputmode="decimal"></label>
    <label>Target rooms per hour<input id="t-hk" type="number" min="0" step="any" inputmode="decimal"></label>
  </div>
  <div class="tabs" id="tabs" role="tablist"></div>
  <section class="panel" id="panel"></section>
</main>`;
