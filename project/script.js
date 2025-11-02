// lp1/app.js
const feesEndpoint = './fees.json'; // local mock API (or replace with your deployed API url)
const pipedreamUrl = 'https://eo0mxxxx.m.pipedream.net'; // <--- REPLACE with your Pipedream endpoint

document.addEventListener('DOMContentLoaded', () => {
  const feesBtn = document.getElementById('feesBtn');
  const modal = document.getElementById('modal');
  const modalClose = document.getElementById('modalClose');
  const feeContent = document.getElementById('feeContent');

  feesBtn.addEventListener('click', async () => {
    openModal();
    feeContent.innerHTML = 'Loading fees...';
    try {
      const res = await fetch(feesEndpoint);
      if (!res.ok) throw new Error('Fee data not found');
      const data = await res.json();
      renderFees(data);
    } catch (err) {
      feeContent.innerHTML = '<p class="error">Could not load fees — try again later.</p>';
      console.error(err);
    }
  });

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  function openModal(){ modal.setAttribute('aria-hidden','false'); }
  function closeModal(){ modal.setAttribute('aria-hidden','true'); }

  function renderFees(data){
    // data is expected nested JSON: { university: "...", courses: [...] }
    if(!data || !data.courses){ feeContent.innerHTML = '<p>No fee data.</p>'; return; }
    const list = data.courses.map(c => {
      return `<div class="fee-row">
        <strong>${c.name}</strong><div>₹ ${c.feeRange.min.toLocaleString()} - ₹ ${c.feeRange.max.toLocaleString()}</div>
        <div class="note">${c.duration} • ${c.degree}</div>
      </div>`;
    }).join('');
    feeContent.innerHTML = `<div>${list}</div>`;
  }

  // Lead form handling
  const leadForm = document.getElementById('leadForm');
  const formMessage = document.getElementById('formMessage');

  leadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formMessage.textContent = '';
    const formData = new FormData(leadForm);
    const payload = {};
    for (const [k,v] of formData.entries()) payload[k] = v.trim();

    // Client-side validation
    if(!/^\d{10}$/.test(payload.phone)){
      formMessage.style.color = 'crimson';
      formMessage.textContent = 'Please enter a valid 10-digit phone number.';
      return;
    }
    if(!payload.email || !/\S+@\S+\.\S+/.test(payload.email)){
      formMessage.style.color = 'crimson';
      formMessage.textContent = 'Please enter a valid email.';
      return;
    }

    // Post to Pipedream endpoint (or your backend)
    try {
      const res = await fetch(pipedreamUrl, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Network response not ok');
      formMessage.style.color = 'green';
      formMessage.textContent = 'Thanks! Your request was received.';
      leadForm.reset();
    } catch (err) {
      console.error(err);
      formMessage.style.color = 'crimson';
      formMessage.textContent = 'Submission failed — please try again later.';
    }
  });

  // Apply Now scroll to form
  document.getElementById('applyNow').addEventListener('click', () => {
    document.getElementById('leadForm').scrollIntoView({behavior:'smooth', block:'center'});
  });

});
