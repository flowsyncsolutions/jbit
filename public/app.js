const form = document.querySelector('#checkout-form');
const total = document.querySelector('#total');
const statusMessage = document.querySelector('#status');
const serviceInputs = [...document.querySelectorAll('input[name="service"]')];

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});

function updateTotal() {
  const cents = serviceInputs
    .filter((input) => input.checked)
    .reduce((sum, input) => sum + Number(input.dataset.amount), 0);

  total.textContent = money.format(cents / 100);
}

serviceInputs.forEach((input) => input.addEventListener('change', updateTotal));
updateTotal();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusMessage.textContent = '';

  const selectedServices = serviceInputs
    .filter((input) => input.checked)
    .map((input) => input.value);

  if (selectedServices.length === 0) {
    statusMessage.textContent = 'Choose a website, application, or both.';
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'Opening Stripe...';

  const formData = new FormData(form);

  try {
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        selectedServices,
        businessName: formData.get('businessName'),
        email: formData.get('email'),
        projectNotes: formData.get('projectNotes')
      })
    });

    const data = await response.json();

    if (!response.ok || !data.url) {
      throw new Error(data.error || 'Unable to start checkout.');
    }

    window.location.href = data.url;
  } catch (error) {
    statusMessage.textContent = error.message;
    submitButton.disabled = false;
    submitButton.textContent = 'Continue to Stripe';
  }
});
