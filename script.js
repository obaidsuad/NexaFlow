// Mobile menu toggle
const mobileBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

mobileBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('hidden');
});

mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.add('hidden'));
});

// Lag-free scroll reveal
const observer = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Copy CLI command
const copyCliBtn = document.getElementById('copy-cli-btn');
const cliCode = document.getElementById('cli-command');

copyCliBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(cliCode.textContent.trim());
    copyCliBtn.textContent = 'Copied ✓';
    setTimeout(() => (copyCliBtn.textContent = 'Copy CLI'), 1800);
  } catch {
    copyCliBtn.textContent = 'Ready';
  }
});

// Subtle live throughput counter update
const rpsEl = document.getElementById('live-rps');
const baseRps = 48920;
setInterval(() => {
  const delta = Math.floor(Math.random() * 640) - 280;
  rpsEl.textContent = `${(baseRps + delta).toLocaleString('en-US')} req/s`;
}, 2400);

// Architecture tabs switcher
const archContent = {
  ingest: {
    badge: 'Step 01 • Edge Ingestion',
    heading: 'Lightweight SDK With Zero Main-Thread Block',
    desc: 'Events are batched asynchronously and compressed at the nearest edge node so your frontend and API responses stay fast.',
    points: [
      'OpenTelemetry & REST/Webhook compatible',
      'Automatic PII redaction before storage'
    ],
    code: `import { initNexaFlow } from '@nexaflow/sdk';

initNexaFlow({
  projectId: 'proj_live_9842a',
  region: 'auto-edge',
  traceSampling: 1.0
});`
  },
  analyze: {
    badge: 'Step 02 • Real-Time Diagnostics',
    heading: 'Instant Latency Spikes & Root-Cause Context',
    desc: 'Correlate p95/p99 response times with deploy commits so you immediately see which change affected performance.',
    points: [
      'Commit-level latency & error diffing',
      'Automated anomaly alerts via Slack or webhook'
    ],
    code: `nexaflow trace inspect --endpoint "/api/v1/checkout" --p99
# Spike detected in release v4.2.1 (DB pool wait: 142ms)`
  },
  scale: {
    badge: 'Step 03 • Automated Guardrails',
    heading: 'Zero-Downtime Rollbacks & Edge Caching',
    desc: 'Configure health thresholds once—NexaFlow automatically shields traffic and rolls back unhealthy releases.',
    points: [
      'Sub-2-second snapshot rollback trigger',
      'Smart cache invalidation across global nodes'
    ],
    code: `nexaflow guard policy set --max-5xx-rate 0.5% --auto-rollback true
# Policy active across 38 edge regions`
  }
};

const archTabs = document.querySelectorAll('.arch-tab');
const archBadge = document.getElementById('arch-badge');
const archHeading = document.getElementById('arch-heading');
const archDesc = document.getElementById('arch-desc');
const archPoints = document.getElementById('arch-points');
const archCode = document.getElementById('arch-code');

archTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.tab;
    const item = archContent[key];
    if (!item) return;

    archTabs.forEach(t => {
      const active = t.dataset.tab === key;
      t.classList.toggle('bg-atelier-dark', active);
      t.classList.toggle('text-white', active);
      t.classList.toggle('bg-white', !active);
      t.classList.toggle('text-slate-700', !active);
      t.classList.toggle('border', !active);
      t.classList.toggle('border-slate-900/15', !active);
    });

    archBadge.textContent = item.badge;
    archHeading.textContent = item.heading;
    archDesc.textContent = item.desc;
    archPoints.innerHTML = item.points
      .map(pt => `<li class="flex items-center gap-2"><span class="text-atelier-teal font-bold">▸</span> ${pt}</li>`)
      .join('');
    archCode.textContent = item.code;
  });
});

// Currency & Billing Cycle State
const currencyRates = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  BDT: { symbol: '৳', rate: 119.5 }
};

let currentCurrency = 'USD';
let billingMode = 'monthly';

const monthlyBtn = document.getElementById('billing-monthly');
const yearlyBtn = document.getElementById('billing-yearly');
const priceEls = document.querySelectorAll('.plan-price');
const currencyDesktop = document.getElementById('currency-select');
const currencyMobile = document.getElementById('currency-select-mobile');

function formatMoney(usdAmount) {
  const cfg = currencyRates[currentCurrency] || currencyRates.USD;
  const converted = Math.round(usdAmount * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

function refreshPricingDisplay() {
  const isYearly = billingMode === 'yearly';
  yearlyBtn.classList.toggle('bg-atelier-dark', isYearly);
  yearlyBtn.classList.toggle('text-white', isYearly);
  yearlyBtn.classList.toggle('text-slate-600', !isYearly);

  monthlyBtn.classList.toggle('bg-atelier-dark', !isYearly);
  monthlyBtn.classList.toggle('text-white', !isYearly);
  monthlyBtn.classList.toggle('text-slate-600', isYearly);

  priceEls.forEach(el => {
    const usdVal = parseFloat(isYearly ? el.dataset.usdYearly : el.dataset.usdMonthly);
    el.textContent = formatMoney(usdVal);
  });

  if (currencyDesktop) currencyDesktop.value = currentCurrency;
  if (currencyMobile) currencyMobile.value = currentCurrency;

  updateEstimator();
}

monthlyBtn.addEventListener('click', () => {
  billingMode = 'monthly';
  refreshPricingDisplay();
});

yearlyBtn.addEventListener('click', () => {
  billingMode = 'yearly';
  refreshPricingDisplay();
});

if (currencyDesktop) {
  currencyDesktop.addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    refreshPricingDisplay();
  });
}

if (currencyMobile) {
  currencyMobile.addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    refreshPricingDisplay();
  });
}

// Interactive Volume & Cost Estimator
const eventsSlider = document.getElementById('events-slider');
const eventsLabel = document.getElementById('events-label');
const recommendedTier = document.getElementById('recommended-tier');
const estimatedCost = document.getElementById('estimated-cost');

function updateEstimator() {
  if (!eventsSlider) return;
  const millions = parseInt(eventsSlider.value, 10);
  eventsLabel.textContent = `${millions}M events/mo`;

  let tierName = 'Starter';
  let usdBase = 0;

  if (millions <= 1) {
    tierName = 'Starter';
    usdBase = 0;
  } else if (millions <= 5) {
    tierName = 'Growth Pro';
    usdBase = billingMode === 'yearly' ? 39 : 49;
  } else if (millions <= 20) {
    tierName = 'Growth Pro + Burst';
    usdBase = billingMode === 'yearly' ? 79 : 99;
  } else {
    tierName = 'Scale Enterprise';
    usdBase = billingMode === 'yearly' ? 159 : 199;
  }

  recommendedTier.textContent = tierName;
  estimatedCost.textContent = `~${formatMoney(usdBase)} / month`;
}

if (eventsSlider) {
  eventsSlider.addEventListener('input', updateEstimator);
}

// FAQ accordion
document.querySelectorAll('.faq-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const content = btn.parentElement.querySelector('.faq-content');
    const icon = btn.parentElement.querySelector('.faq-icon');
    const willOpen = content.classList.contains('hidden');
    content.classList.toggle('hidden', !willOpen);
    icon.textContent = willOpen ? '−' : '+';
  });
});

// Modal controls
const demoModal = document.getElementById('demo-modal');
const modalOptionInput = document.getElementById('modal-option-input');
const demoForm = document.getElementById('demo-form');
const demoSuccess = document.getElementById('demo-success');

function openDemoModal(optionName) {
  modalOptionInput.value = optionName;
  demoForm.classList.remove('hidden');
  demoSuccess.classList.add('hidden');
  demoModal.classList.remove('hidden');
  demoModal.classList.add('flex');
}

function closeDemoModal() {
  demoModal.classList.add('hidden');
  demoModal.classList.remove('flex');
}

demoModal.addEventListener('click', e => {
  if (e.target === demoModal) closeDemoModal();
});

demoForm.addEventListener('submit', e => {
  e.preventDefault();
  demoForm.classList.add('hidden');
  demoSuccess.classList.remove('hidden');
  setTimeout(() => {
    closeDemoModal();
    demoForm.reset();
  }, 2200);
});

// Initialize pricing & estimator
refreshPricingDisplay();
