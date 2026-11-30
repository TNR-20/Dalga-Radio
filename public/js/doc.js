// The plain text pages (privacy policy, about), written by tools/seo.py: just the pixel logo, and on the privacy
// page a button that reopens Google's consent message for visitors who were asked (EEA, UK, Switzerland).
import './pixel/skin.js';

const btn = document.getElementById('consentBtn');
if (btn) {
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({
    CONSENT_DATA_READY: () => {
      // only where the consent message applies: there Google's CMP answers with gdprApplies
      window.__tcfapi?.('getTCData', 2, (data, ok) => { if (ok && data?.gdprApplies) btn.hidden = false; });
    },
  });
  btn.addEventListener('click', () => window.googlefc.showRevocationMessage?.());
}
