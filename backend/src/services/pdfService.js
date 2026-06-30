const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const https = require('https');
const http = require('http');
const path = require('path');
const fs = require('fs').promises;

const DESTINATION_IMAGES = {
  goa: 'photo-1512343879784-a960bf40e7f2',
  manali: 'photo-1558618666-fcd25c85cd64',
  jaipur: 'photo-1477587458883-47145ed94245',
  kerala: 'photo-1602216056096-3b40cc0c9944',
  varanasi: 'photo-1561361513-2d000a50f0dc',
  ladakh: 'photo-1506905925346-21bda4d32df4',
  mumbai: 'photo-1595658658481-d53d3f999875',
  delhi: 'photo-1587474260584-136574528ed5',
  agra: 'photo-1564507592333-c60657eea523',
  udaipur: 'photo-1568454537842-d933259bb258',
  paris: 'photo-1502602305122-823d9c5b0d7e',
  tokyo: 'photo-1540959733332-eab4deabeeaf',
  bali: 'photo-1537996194471-e657df975ab4',
  dubai: 'photo-1512453979798-5ea266f8880c',
  singapore: 'photo-1508964942454-1a56651d54ac',
  london: 'photo-1513635269975-59663e0ac1ad',
};
const FALLBACK_PHOTO = 'photo-1469854523086-cc02fe5d8800';

const PERIOD_COLORS = {
  Morning:   { bg: '#fef3c7', color: '#92400e', dot: '#f59e0b' },
  Afternoon: { bg: '#dbeafe', color: '#1e40af', dot: '#3b82f6' },
  Evening:   { bg: '#ede9fe', color: '#5b21b6', dot: '#8b5cf6' },
  Night:     { bg: '#1e1b4b', color: '#c4b5fd', dot: '#6366f1' },
};

const CATEGORY_COLORS = {
  accommodation: '#6366f1',
  food:          '#f59e0b',
  transport:     '#10b981',
  activities:    '#8b5cf6',
  shopping:      '#ec4899',
  miscellaneous: '#94a3b8',
};

class PDFService {
  getDestinationImageUrl(destination = '', w = 1400, h = 700) {
    const key = destination.toLowerCase().replace(/\s+/g, '_').split(',')[0].trim();
    const photoId = DESTINATION_IMAGES[key] || FALLBACK_PHOTO;
    return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;
  }

  async fetchImageAsBase64(url, redirectCount = 0) {
    if (redirectCount > 5) return null;
    return new Promise((resolve) => {
      const mod = url.startsWith('https') ? https : http;
      mod.get(url, { headers: { 'User-Agent': 'TravelMindAI/1.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return this.fetchImageAsBase64(res.headers.location, redirectCount + 1).then(resolve);
        }
        if (res.statusCode !== 200) return resolve(null);
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          const mime = res.headers['content-type'] || 'image/jpeg';
          resolve(`data:${mime};base64,${Buffer.concat(chunks).toString('base64')}`);
        });
      }).on('error', () => resolve(null));
    });
  }

  async generateTripPDF(trip, user) {
    let browser;
    try {
      const tripPlain = trip.toObject ? trip.toObject() : trip;

      const [qrCodeDataUrl, coverImgData] = await Promise.all([
        QRCode.toDataURL(
          `${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard/trips/${tripPlain._id}`,
          { width: 160, margin: 2, color: { dark: '#6366f1', light: '#ffffff' } }
        ),
        this.fetchImageAsBase64(this.getDestinationImageUrl(tripPlain.destination)),
      ]);

      const html = this.generateHTML(tripPlain, user, qrCodeDataUrl, coverImgData);

      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-web-security'],
      });

      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
      });

      const outputDir = path.join(__dirname, '../../uploads/pdfs');
      await fs.mkdir(outputDir, { recursive: true });
      const fileName = `trip-${tripPlain._id}-${Date.now()}.pdf`;
      await fs.writeFile(path.join(outputDir, fileName), pdfBuffer);

      return { fileName, buffer: pdfBuffer };
    } finally {
      if (browser) await browser.close();
    }
  }

  generateHTML(trip, user, qrCodeDataUrl, coverImgData) {
    const totalBudget = trip.budget?.total || 0;
    const spentBudget = trip.budget?.spent || 0;
    const remaining = totalBudget - spentBudget;
    const budgetPercent = totalBudget > 0 ? Math.min(100, Math.round((spentBudget / totalBudget) * 100)) : 0;
    const breakdown = trip.budget?.breakdown || {};
    const startDate = trip.startDate ? new Date(trip.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Flexible';
    const endDate = trip.endDate ? new Date(trip.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

    // Budget breakdown bars
    const breakdownHTML = Object.entries(breakdown).map(([cat, amt]) => {
      const pct = totalBudget > 0 ? Math.round((amt / totalBudget) * 100) : 0;
      const color = CATEGORY_COLORS[cat] || '#94a3b8';
      return `
        <div class="breakdown-row">
          <div class="breakdown-label">
            <span class="breakdown-dot" style="background:${color}"></span>
            <span class="breakdown-cat">${cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
          </div>
          <div class="breakdown-bar-wrap">
            <div class="breakdown-bar" style="width:${pct}%;background:${color}"></div>
          </div>
          <span class="breakdown-amt">₹${Number(amt).toLocaleString()}</span>
        </div>`;
    }).join('');

    // Day cards
    const dayCards = (trip.itinerary || []).map((day, idx) => {
      const gradients = [
        'linear-gradient(135deg,#4f46e5,#7c3aed)',
        'linear-gradient(135deg,#0891b2,#6366f1)',
        'linear-gradient(135deg,#059669,#0891b2)',
        'linear-gradient(135deg,#d97706,#dc2626)',
        'linear-gradient(135deg,#7c3aed,#db2777)',
        'linear-gradient(135deg,#1d4ed8,#059669)',
      ];
      const grad = gradients[idx % gradients.length];

      const periods = ['morning', 'afternoon', 'evening', 'night'];
      const activitiesHTML = periods.map(period => {
        const acts = day.sections?.[period] || [];
        if (!acts.length) return '';
        const pc = PERIOD_COLORS[period.charAt(0).toUpperCase() + period.slice(1)];
        return `
          <div class="period-block">
            <div class="period-label" style="color:${pc.dot}">
              <span class="period-dot" style="background:${pc.dot}"></span>
              ${period.charAt(0).toUpperCase() + period.slice(1)}
            </div>
            ${acts.map(a => `
              <div class="activity-card">
                <div class="activity-top">
                  <span class="activity-time">${a.time || ''}</span>
                  ${a.estimatedCost > 0 ? `<span class="activity-cost">₹${Number(a.estimatedCost).toLocaleString()}</span>` : ''}
                </div>
                <div class="activity-title">${a.title || ''}</div>
                ${a.description ? `<div class="activity-desc">${a.description}</div>` : ''}
                ${a.location ? `<div class="activity-location">📍 ${a.location}</div>` : ''}
                ${a.tips ? `<div class="activity-tip">💡 ${a.tips}</div>` : ''}
              </div>
            `).join('')}
          </div>`;
      }).join('');

      return `
        <div class="day-card">
          <div class="day-header" style="background:${grad}">
            <div class="day-number">Day ${day.dayNumber}</div>
            <div class="day-theme-title">${day.theme || `Day ${day.dayNumber}`}</div>
            <div class="day-cost">₹${(day.totalDayCost || 0).toLocaleString()}</div>
            ${day.accommodation ? `
              <div class="day-hotel">🏨 ${day.accommodation.name}
                ${day.accommodation.estimatedCost ? ` · ₹${Number(day.accommodation.estimatedCost).toLocaleString()}/night` : ''}
              </div>` : ''}
          </div>
          <div class="day-body">
            ${activitiesHTML || '<p class="no-acts">No activities planned for this day.</p>'}
          </div>
        </div>`;
    }).join('');

    // Hidden gems
    const gemsHTML = (trip.hiddenGems || []).slice(0, 6).map(g => `
      <div class="gem-card">
        <div class="gem-name">✨ ${g.name}</div>
        <div class="gem-desc">${g.description || ''}</div>
        ${g.localTip ? `<div class="gem-tip">💡 ${g.localTip}</div>` : ''}
      </div>
    `).join('');

    // Packing list
    const packingHTML = Array.isArray(trip.itinerary?.[0]) ? '' :
      (trip.packingList || []).length > 0
        ? `<div class="packing-grid">${(trip.packingList || []).map(item => `<div class="pack-item">☐ ${item}</div>`).join('')}</div>`
        : '';

    // Travel tips
    const tipsHTML = (trip.travelTips || []).map((tip, i) => `
      <div class="tip-row"><span class="tip-num">${i + 1}</span><span class="tip-text">${tip}</span></div>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${trip.title} — TravelMind AI</title>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { font-family: 'Segoe UI', Arial, sans-serif; background:#fff; color:#1e1b4b; }

/* ── COVER ── */
.cover {
  width:210mm; min-height:297mm;
  position:relative; display:flex; flex-direction:column;
  justify-content:flex-end; page-break-after:always; overflow:hidden;
}
.cover-img {
  position:absolute; inset:0; width:100%; height:100%;
  object-fit:cover; object-position:center;
}
.cover-overlay {
  position:absolute; inset:0;
  background:linear-gradient(175deg,rgba(15,10,40,0.45) 0%,rgba(15,10,40,0.92) 55%,rgba(10,5,30,0.98) 100%);
}
.cover-body { position:relative; z-index:2; padding:52px 56px 48px; }
.brand-badge {
  display:inline-flex; align-items:center; gap:8px;
  background:rgba(99,102,241,0.25); border:1px solid rgba(99,102,241,0.5);
  border-radius:100px; padding:6px 16px; margin-bottom:28px;
}
.brand-dot { width:8px; height:8px; border-radius:50%; background:#818cf8; }
.brand-text { font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#a5b4fc; font-weight:600; }
.cover-title { font-size:46px; font-weight:800; color:#fff; line-height:1.15; margin-bottom:14px; }
.cover-dest { font-size:20px; color:rgba(255,255,255,0.65); margin-bottom:36px; }
.cover-stats { display:flex; gap:16px; margin-bottom:44px; flex-wrap:wrap; }
.stat-pill {
  background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.15);
  border-radius:12px; padding:14px 22px;
}
.stat-label { font-size:10px; text-transform:uppercase; letter-spacing:2px; color:rgba(255,255,255,0.45); margin-bottom:4px; }
.stat-value { font-size:18px; font-weight:700; color:#c4b5fd; }
.cover-footer { display:flex; align-items:flex-end; justify-content:space-between; }
.cover-date { font-size:13px; color:rgba(255,255,255,0.4); }
.cover-date strong { color:rgba(255,255,255,0.7); display:block; font-size:15px; }
.qr-wrap { text-align:center; }
.qr-wrap img { width:90px; border-radius:10px; background:#fff; padding:6px; }
.qr-wrap p { font-size:9px; color:rgba(255,255,255,0.3); margin-top:5px; letter-spacing:1px; text-transform:uppercase; }

/* ── PAGE SHELL ── */
.page { padding:52px 56px; page-break-before:always; }
.section-eyebrow { font-size:10px; letter-spacing:3px; text-transform:uppercase; color:#6366f1; font-weight:700; margin-bottom:6px; }
.section-title { font-size:28px; font-weight:800; color:#1e1b4b; margin-bottom:32px; }

/* ── BUDGET ── */
.budget-summary { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:32px; }
.bsum-card { border-radius:16px; padding:22px; }
.bsum-card.total { background:linear-gradient(135deg,#4f46e5,#7c3aed); color:#fff; }
.bsum-card.spent { background:#fef2f2; border:1.5px solid #fecaca; }
.bsum-card.left  { background:#f0fdf4; border:1.5px solid #bbf7d0; }
.bsum-label { font-size:11px; text-transform:uppercase; letter-spacing:1.5px; opacity:.7; margin-bottom:6px; }
.bsum-value { font-size:26px; font-weight:800; }
.bsum-card.total .bsum-value { color:#fff; }
.bsum-card.spent .bsum-value { color:#dc2626; }
.bsum-card.left .bsum-value  { color:#16a34a; }

.overall-bar { background:#f1f5f9; border-radius:100px; height:10px; margin:0 0 8px; overflow:hidden; }
.overall-fill { height:100%; border-radius:100px; background:linear-gradient(90deg,#6366f1,#a855f7); width:${budgetPercent}%; }
.bar-legend { display:flex; justify-content:space-between; font-size:12px; color:#64748b; margin-bottom:32px; }

.breakdown-row { display:flex; align-items:center; gap:12px; margin-bottom:10px; }
.breakdown-label { display:flex; align-items:center; gap:8px; width:120px; flex-shrink:0; }
.breakdown-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
.breakdown-cat { font-size:13px; color:#374151; font-weight:500; }
.breakdown-bar-wrap { flex:1; background:#f1f5f9; border-radius:100px; height:8px; overflow:hidden; }
.breakdown-bar { height:100%; border-radius:100px; }
.breakdown-amt { font-size:13px; font-weight:600; color:#1e1b4b; width:90px; text-align:right; flex-shrink:0; }

/* ── DAY CARDS ── */
.day-card { border-radius:18px; overflow:hidden; margin-bottom:28px; border:1.5px solid #e8e8f0; page-break-inside:avoid; }
.day-header { padding:22px 28px 20px; color:#fff; }
.day-number { font-size:11px; letter-spacing:3px; text-transform:uppercase; opacity:.75; margin-bottom:4px; }
.day-theme-title { font-size:22px; font-weight:800; margin-bottom:6px; }
.day-cost { font-size:15px; font-weight:600; opacity:.85; margin-bottom:8px; }
.day-hotel { font-size:12px; opacity:.75; background:rgba(255,255,255,0.15); display:inline-block; padding:4px 12px; border-radius:100px; }
.day-body { padding:24px 28px; background:#fafafa; }

.period-block { margin-bottom:20px; }
.period-label { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:2px; display:flex; align-items:center; gap:8px; margin-bottom:12px; }
.period-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }

.activity-card { background:#fff; border:1.5px solid #e8e8f0; border-radius:12px; padding:16px; margin-bottom:10px; }
.activity-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; }
.activity-time { font-size:12px; color:#94a3b8; font-weight:600; }
.activity-cost { font-size:13px; font-weight:700; color:#6366f1; background:#eef2ff; padding:2px 10px; border-radius:100px; }
.activity-title { font-size:15px; font-weight:700; color:#1e1b4b; margin-bottom:5px; }
.activity-desc { font-size:12px; color:#64748b; line-height:1.6; margin-bottom:5px; }
.activity-location { font-size:11px; color:#94a3b8; margin-bottom:3px; }
.activity-tip { font-size:11px; color:#059669; font-style:italic; }
.no-acts { font-size:13px; color:#94a3b8; text-align:center; padding:20px 0; }

/* ── HIDDEN GEMS ── */
.gems-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:16px; }
.gem-card { background:#fff; border:1.5px solid #e8e8f0; border-radius:14px; padding:20px; }
.gem-name { font-size:15px; font-weight:700; color:#1e1b4b; margin-bottom:6px; }
.gem-desc { font-size:12px; color:#64748b; line-height:1.6; margin-bottom:8px; }
.gem-tip { font-size:11px; color:#059669; font-style:italic; }

/* ── PACKING / TIPS ── */
.packing-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.pack-item { font-size:13px; color:#374151; background:#f8fafc; border:1px solid #e2e8f0; padding:8px 14px; border-radius:8px; }
.tip-row { display:flex; align-items:flex-start; gap:16px; margin-bottom:14px; }
.tip-num { width:28px; height:28px; border-radius:50%; background:linear-gradient(135deg,#6366f1,#8b5cf6); color:#fff; font-size:13px; font-weight:700; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.tip-text { font-size:14px; color:#374151; line-height:1.6; padding-top:3px; }

/* ── DIVIDER ── */
.divider { height:1px; background:linear-gradient(90deg,transparent,#e8e8f0,transparent); margin:36px 0; }

/* ── FOOTER ── */
.pdf-footer {
  background:linear-gradient(135deg,#1e1b4b,#312e81);
  padding:32px 56px; display:flex; justify-content:space-between; align-items:center;
}
.footer-brand { font-size:18px; font-weight:800; color:#fff; }
.footer-brand span { color:#a5b4fc; }
.footer-meta { font-size:12px; color:rgba(255,255,255,0.45); text-align:right; }
.footer-meta strong { color:rgba(255,255,255,0.75); display:block; }
</style>
</head>
<body>

<!-- ═══════════════ COVER PAGE ═══════════════ -->
<div class="cover">
  ${coverImgData ? `<img class="cover-img" src="${coverImgData}" alt="cover" />` : ''}
  <div class="cover-overlay"></div>
  <div class="cover-body">
    <div class="brand-badge">
      <span class="brand-dot"></span>
      <span class="brand-text">TravelMind AI</span>
    </div>
    <div class="cover-title">${trip.title}</div>
    <div class="cover-dest">📍 ${trip.destination}</div>
    <div class="cover-stats">
      <div class="stat-pill">
        <div class="stat-label">Duration</div>
        <div class="stat-value">${trip.numberOfDays} Days</div>
      </div>
      <div class="stat-pill">
        <div class="stat-label">Travelers</div>
        <div class="stat-value">${trip.numberOfTravelers}</div>
      </div>
      <div class="stat-pill">
        <div class="stat-label">Budget</div>
        <div class="stat-value">₹${totalBudget.toLocaleString()}</div>
      </div>
      <div class="stat-pill">
        <div class="stat-label">Style</div>
        <div class="stat-value" style="text-transform:capitalize">${trip.travelStyle || 'Cultural'}</div>
      </div>
    </div>
    <div class="cover-footer">
      <div class="cover-date">
        <strong>${startDate}${endDate ? ' → ' + endDate : ''}</strong>
        Prepared for ${user?.name || 'Traveler'}
      </div>
      ${qrCodeDataUrl ? `
        <div class="qr-wrap">
          <img src="${qrCodeDataUrl}" alt="QR" />
          <p>Scan to view online</p>
        </div>` : ''}
    </div>
  </div>
</div>

<!-- ═══════════════ BUDGET PAGE ═══════════════ -->
<div class="page">
  <div class="section-eyebrow">Financial Overview</div>
  <div class="section-title">Budget Breakdown</div>

  <div class="budget-summary">
    <div class="bsum-card total">
      <div class="bsum-label">Total Budget</div>
      <div class="bsum-value">₹${totalBudget.toLocaleString()}</div>
    </div>
    <div class="bsum-card spent">
      <div class="bsum-label">Estimated Spend</div>
      <div class="bsum-value">₹${spentBudget.toLocaleString()}</div>
    </div>
    <div class="bsum-card left">
      <div class="bsum-label">Remaining</div>
      <div class="bsum-value">₹${remaining.toLocaleString()}</div>
    </div>
  </div>

  <div class="overall-bar"><div class="overall-fill"></div></div>
  <div class="bar-legend"><span>${budgetPercent}% of budget used</span><span>₹${remaining.toLocaleString()} left</span></div>

  ${breakdownHTML ? `
    <div class="section-eyebrow">By Category</div>
    <div style="margin-top:16px">${breakdownHTML}</div>
  ` : ''}

  ${(trip.travelTips || []).length > 0 ? `
    <div class="divider"></div>
    <div class="section-eyebrow">Before You Go</div>
    <div class="section-title" style="font-size:22px;margin-bottom:20px">Travel Tips</div>
    ${tipsHTML}
  ` : ''}
</div>

<!-- ═══════════════ ITINERARY PAGES ═══════════════ -->
${(trip.itinerary || []).length > 0 ? `
<div class="page">
  <div class="section-eyebrow">Your Journey</div>
  <div class="section-title">Day-by-Day Itinerary</div>
  ${dayCards}
</div>` : ''}

<!-- ═══════════════ HIDDEN GEMS ═══════════════ -->
${(trip.hiddenGems || []).length > 0 ? `
<div class="page">
  <div class="section-eyebrow">Off the Beaten Path</div>
  <div class="section-title">Hidden Gems</div>
  <div class="gems-grid">${gemsHTML}</div>
</div>` : ''}

<!-- ═══════════════ PACKING LIST ═══════════════ -->
${(trip.packingList || []).length > 0 ? `
<div class="page">
  <div class="section-eyebrow">What to Bring</div>
  <div class="section-title">Packing List</div>
  ${packingHTML}
</div>` : ''}

<!-- ═══════════════ FOOTER ═══════════════ -->
<div class="pdf-footer">
  <div class="footer-brand">Travel<span>Mind</span> AI</div>
  <div class="footer-meta">
    <strong>${user?.name || 'Traveler'}</strong>
    Generated on ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
  </div>
</div>

</body>
</html>`;
  }
}

module.exports = new PDFService();
