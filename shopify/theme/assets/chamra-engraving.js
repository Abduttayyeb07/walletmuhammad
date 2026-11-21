// Chamra: shows the engraving text field when "Add engraving" is selected,
// and stops add-to-cart if that variant is chosen without any text.
// Uses document-level listeners so it keeps working after Dawn re-renders parts of the page.
(() => {
  if (window.chamraEngravingReady) return;
  window.chamraEngravingReady = true;

  const WANTED = 'Add engraving';

  const engravingSelected = (scope) => {
    const picks = scope.querySelectorAll('variant-selects input[type="radio"]:checked, variant-selects select');
    return Array.from(picks).some((el) => {
      const value = el.tagName === 'SELECT' ? el.options[el.selectedIndex]?.value : el.value;
      return value === WANTED;
    });
  };

  const sync = (section) => {
    const box = section.querySelector('[data-chamra-engraving]');
    if (!box) return;
    const on = engravingSelected(section);
    const input = box.querySelector('input');
    box.classList.toggle('is-hidden', !on);
    input.disabled = !on; // disabled inputs are not sent to the cart
    if (!on) box.querySelector('.chamra-engraving__error').hidden = true;
  };

  const sectionOf = (el) => el.closest('.shopify-section, section, product-info') || document;

  document.addEventListener('change', (e) => {
    if (e.target.closest('variant-selects')) {
      // Wait a tick so Dawn has updated the checked state.
      setTimeout(() => sync(sectionOf(e.target)), 0);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.matches('.chamra-engraving__input')) {
      e.target.closest('[data-chamra-engraving]').querySelector('.chamra-engraving__error').hidden = true;
    }
  });

  // Capture phase runs before Dawn's own submit handler on the product form.
  document.addEventListener(
    'submit',
    (e) => {
      const form = e.target;
      if (!form.id || !form.id.startsWith('product-form-')) return;
      const input = document.querySelector(`.chamra-engraving__input[form="${form.id}"]`);
      if (!input || input.disabled) return;
      if (input.value.trim() === '') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const box = input.closest('[data-chamra-engraving]');
        box.querySelector('.chamra-engraving__error').hidden = false;
        input.focus();
      }
    },
    true
  );

  document.querySelectorAll('[data-chamra-engraving]').forEach((box) => sync(sectionOf(box)));
})();
