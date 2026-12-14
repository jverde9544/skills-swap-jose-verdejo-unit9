// Skills now come from the backend API instead of a hardcoded array.
let allSkills = [];
let currentCategory = 'All';

const skillList = document.getElementById('skill-list');
const skillStatus = document.getElementById('skill-status');

function renderSkills(container, list) {
  container.innerHTML = '';
  if (list.length === 0) {
    container.textContent = 'No skills found.';
    return;
  }
  list.forEach((skill) => {
    const card = document.createElement('div');
    card.className = 'card';

    const title = document.createElement('h3');
    title.textContent = skill.title;

    const category = document.createElement('p');
    category.textContent = skill.category;

    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = Number(skill.price) === 0 ? 'Free' : `$${skill.price}/hr`;

    const provider = document.createElement('p');
    provider.className = 'provider';
    provider.textContent = `Provider: ${skill.provider || 'Anonymous'}`;

    const details = document.createElement('p');
    details.className = 'details';
    details.hidden = true;
    details.textContent = skill.description;

    card.append(title, category, price, provider, details);
    // Click a card to show or hide its description
    card.addEventListener('click', () => {
      details.hidden = !details.hidden;
    });
    container.appendChild(card);
  });
}

function showCurrentSkills() {
  renderSkills(skillList, filterSkillsByCategory(allSkills, currentCategory));
}

// Waits for fetchSkills() to resolve, stores the data, and renders it
async function loadSkills() {
  try {
    allSkills = await window.apiService.fetchSkills();
    skillStatus.textContent = '';
    showCurrentSkills();
  } catch (error) {
    skillStatus.textContent =
      'Could not load skills. Is the backend running on http://localhost:3000?';
  }
}

// Category filter buttons
document.querySelectorAll('[data-category]').forEach((button) => {
  button.addEventListener('click', () => {
    currentCategory = button.dataset.category;
    showCurrentSkills();
  });
});

// Add-skill form: create the skill in the database, then reload the list
const addSkillForm = document.getElementById('add-skill-form');
const formMessage = document.getElementById('form-message');

addSkillForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const skillData = {
    title: document.getElementById('skill-title').value.trim(),
    category: document.getElementById('skill-category').value,
    price: Number(document.getElementById('skill-price').value),
    description: document.getElementById('skill-description').value.trim(),
  };

  if (!skillData.title || !skillData.description || skillData.price < 0) {
    formMessage.textContent = 'Please fill in every field with a price of 0 or more.';
    return;
  }

  try {
    await window.apiService.createSkill(skillData);
    formMessage.textContent = `"${skillData.title}" was added!`;
    addSkillForm.reset();
    await loadSkills();
  } catch (error) {
    formMessage.textContent = 'Could not add the skill. Please try again.';
  }
});

// Cost calculator
document.getElementById('calculate-btn').addEventListener('click', () => {
  const rate = document.getElementById('rate').value;
  const hours = document.getElementById('hours').value;
  const result = document.getElementById('cost-result');

  if (rate === '' || hours === '' || Number(rate) < 0 || Number(hours) < 0) {
    result.textContent = 'Enter a rate and hours of 0 or more.';
    return;
  }
  const total = calculateTotalCosts(Number(rate), Number(hours));
  result.textContent = `Total: $${total.toFixed(2)}`;
});

// Match finder (uses the skills loaded from the API)
document.getElementById('match-btn').addEventListener('click', () => {
  const category = document.getElementById('match-category').value;
  const maxPrice = document.getElementById('max-price').value;
  const results = document.getElementById('match-results');

  if (maxPrice === '' || Number(maxPrice) < 0) {
    results.textContent = 'Enter a max price of 0 or more.';
    return;
  }
  const needs = { category, maxPrice: Number(maxPrice) };
  renderSkills(results, matchSkillsToUser(needs, allSkills));
});

loadSkills();
