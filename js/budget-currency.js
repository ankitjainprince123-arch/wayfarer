/* ==========================================================================
   WAYFARER — Travel Budget Tracker & Live Currency Converter
   ========================================================================== */

window.WayfarerFinance = (() => {
  const CATEGORIES = ['Transportation', 'Accommodation', 'Food', 'Shopping', 'Activities', 'Other'];

  // ---------------- BUDGET TRACKER ----------------
  function getBudgetState() {
    return WayfarerApp.getStore('wayfarer_budget_state', {
      totalBudget: 25000,
      expenses: [
        { id: 'ex-1', title: 'Jaipur → Ajmer Pooled Cab', category: 'Transportation', amount: 900 },
        { id: 'ex-2', title: 'Heritage Haveli Stay (2 nights)', category: 'Accommodation', amount: 6400 },
        { id: 'ex-3', title: 'Rajasthani Thali & Cafe', category: 'Food', amount: 1450 }
      ]
    });
  }

  function saveBudgetState(state) {
    WayfarerApp.setStore('wayfarer_budget_state', state);
  }

  function renderBudget() {
    const summaryEl = document.getElementById('budget-summary-stats');
    const chartEl = document.getElementById('budget-chart-bars');
    const listEl = document.getElementById('budget-expense-list');
    const totalInput = document.getElementById('budget-total-input');
    if (!summaryEl || !chartEl || !listEl) return;

    const state = getBudgetState();
    if (totalInput && document.activeElement !== totalInput) {
      totalInput.value = state.totalBudget;
    }

    const totalSpent = state.expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const remaining = state.totalBudget - totalSpent;

    summaryEl.innerHTML = `
      <div class="stat-box">
        <span class="stat-box-label">Total Budget</span>
        <span class="stat-box-value">₹${Number(state.totalBudget).toLocaleString('en-IN')}</span>
      </div>
      <div class="stat-box">
        <span class="stat-box-label">Total Expenses</span>
        <span class="stat-box-value">₹${totalSpent.toLocaleString('en-IN')}</span>
      </div>
      <div class="stat-box">
        <span class="stat-box-label">Remaining</span>
        <span class="stat-box-value ${remaining < 0 ? 'text-danger' : 'text-green'}">₹${remaining.toLocaleString('en-IN')}</span>
      </div>
    `;

    // Category breakdown chart
    const totalsByCat = {};
    CATEGORIES.forEach((c) => (totalsByCat[c] = 0));
    state.expenses.forEach((e) => {
      totalsByCat[e.category] = (totalsByCat[e.category] || 0) + Number(e.amount);
    });

    const maxBase = Math.max(totalSpent, 1);
    chartEl.innerHTML = CATEGORIES.map((cat) => {
      const val = totalsByCat[cat];
      const pct = Math.round((val / maxBase) * 100);
      return `
        <div class="budget-bar-row">
          <div class="budget-bar-label">
            <span>${cat}</span>
            <span>₹${val.toLocaleString('en-IN')} (${pct}%)</span>
          </div>
          <div class="budget-bar-track">
            <div class="budget-bar-fill" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    }).join('');

    // Expense list
    if (state.expenses.length === 0) {
      listEl.innerHTML = `<p class="text-muted" style="font-size:0.875rem;">No expenses logged yet.</p>`;
    } else {
      listEl.innerHTML = state.expenses
        .map(
          (ex) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border-color);gap:10px;">
            <div>
              <strong style="font-size:0.9rem;">${WayfarerApp.escapeHtml(ex.title)}</strong>
              <div class="text-muted" style="font-size:0.78rem;">${WayfarerApp.escapeHtml(ex.category)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <strong>₹${Number(ex.amount).toLocaleString('en-IN')}</strong>
              <button type="button" class="btn btn-secondary btn-sm" data-del-expense="${ex.id}" aria-label="Delete expense">✕</button>
            </div>
          </div>
        `
        )
        .join('');

      listEl.querySelectorAll('[data-del-expense]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const idToDel = btn.dataset.delExpense;
          const updated = getBudgetState();
          updated.expenses = updated.expenses.filter((x) => x.id !== idToDel);
          saveBudgetState(updated);
          renderBudget();

          const sb = window.WayfarerSupabase?.getClient();
          const user = await window.WayfarerSupabase?.getCurrentUser();
          if (sb && user) {
            await sb.from('budget_expenses').delete().match({ id: idToDel, user_id: user.id });
          }
          WayfarerApp.toast('Expense removed.');
        });
      });
    }
  }

  async function syncBudgetFromSupabase() {
    const sb = window.WayfarerSupabase?.getClient();
    const user = await window.WayfarerSupabase?.getCurrentUser();
    if (!sb || !user) return;

    const [{ data: settings }, { data: expenses }] = await Promise.all([
      sb.from('budget_settings').select('total_budget').eq('user_id', user.id).maybeSingle(),
      sb.from('budget_expenses').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    ]);

    const current = getBudgetState();
    if (settings && settings.total_budget !== undefined) {
      current.totalBudget = Number(settings.total_budget);
    }
    if (Array.isArray(expenses)) {
      current.expenses = expenses;
    }
    saveBudgetState(current);
    renderBudget();
  }

  function initBudgetTracker() {
    if (!document.getElementById('budget-summary-stats')) return;
    renderBudget();
    syncBudgetFromSupabase();

    const totalInput = document.getElementById('budget-total-input');
    if (totalInput) {
      totalInput.addEventListener('change', async () => {
        const val = Math.max(0, Number(totalInput.value) || 0);
        const state = getBudgetState();
        state.totalBudget = val;
        saveBudgetState(state);
        renderBudget();

        const sb = window.WayfarerSupabase?.getClient();
        const user = await window.WayfarerSupabase?.getCurrentUser();
        if (sb && user) {
          await sb.from('budget_settings').upsert({
            user_id: user.id,
            total_budget: val,
            updated_at: new Date().toISOString()
          });
          WayfarerApp.toast('Total budget synced to Supabase.');
        } else {
          WayfarerApp.toast('Total budget updated.');
        }
      });
    }

    const form = document.getElementById('budget-expense-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('expense-title').value.trim();
        const category = document.getElementById('expense-category').value;
        const amount = Number(document.getElementById('expense-amount').value);

        if (!title || !amount || amount <= 0) {
          WayfarerApp.toast('Enter a valid expense title and amount.', 'error');
          return;
        }

        const sb = window.WayfarerSupabase?.getClient();
        const user = await window.WayfarerSupabase?.getCurrentUser();

        if (sb && user) {
          const { data, error } = await sb
            .from('budget_expenses')
            .insert({ user_id: user.id, title, category, amount })
            .select()
            .single();
          if (error) {
            WayfarerApp.toast(`Supabase error: ${error.message}`, 'error');
            return;
          }
          const state = getBudgetState();
          state.expenses.unshift(data);
          saveBudgetState(state);
          form.reset();
          renderBudget();
          WayfarerApp.toast('Expense saved to Supabase.');
        } else {
          const state = getBudgetState();
          state.expenses.unshift({
            id: `ex-${Date.now()}`,
            title,
            category,
            amount
          });
          saveBudgetState(state);
          form.reset();
          renderBudget();
          WayfarerApp.toast('Expense added locally.');
        }
      });
    }
  }

  // ---------------- CURRENCY CONVERTER ----------------
  async function convertCurrency() {
    const amountInput = document.getElementById('curr-amount');
    const fromSelect = document.getElementById('curr-from');
    const toSelect = document.getElementById('curr-to');
    const resultEl = document.getElementById('curr-result');
    const metaEl = document.getElementById('curr-meta');
    if (!amountInput || !fromSelect || !toSelect || !resultEl) return;

    const amount = parseFloat(amountInput.value);
    const from = fromSelect.value;
    const to = toSelect.value;

    if (isNaN(amount) || amount < 0) {
      resultEl.textContent = 'Enter a valid amount';
      return;
    }

    resultEl.textContent = 'Fetching live rate...';
    if (metaEl) metaEl.textContent = '';

    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`);
      if (!res.ok) throw new Error('Rate API error');
      const data = await res.json();
      const rate = data.rates && data.rates[to];
      if (!rate) throw new Error('Currency pair unavailable');

      const converted = (amount * rate).toFixed(2);
      resultEl.textContent = `${Number(converted).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${to}`;
      if (metaEl) {
        const updated = data.time_last_update_utc ? data.time_last_update_utc.slice(0, 22) : 'Latest';
        metaEl.textContent = `1 ${from} = ${rate.toFixed(4)} ${to} · Updated: ${updated} UTC`;
      }
    } catch (err) {
      resultEl.textContent = 'Conversion unavailable';
      if (metaEl) {
        metaEl.textContent = 'Could not reach exchange-rate API. Check internet connectivity.';
      }
    }
  }

  function initCurrencyConverter() {
    const form = document.getElementById('currency-form');
    const swapBtn = document.getElementById('curr-swap-btn');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      convertCurrency();
    });

    if (swapBtn) {
      swapBtn.addEventListener('click', () => {
        const fromSelect = document.getElementById('curr-from');
        const toSelect = document.getElementById('curr-to');
        const tmp = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = tmp;
        convertCurrency();
      });
    }

    convertCurrency();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBudgetTracker();
    initCurrencyConverter();
  });

  return { renderBudget, convertCurrency };
})();
