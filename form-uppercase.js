const uppercaseTextSelector = 'input[type="text"]:not([readonly]):not([name="clientEmail"]), input[type="tel"]:not([readonly]), textarea:not([readonly])';

function uppercaseTextInput(input) {
  if (!input.matches(uppercaseTextSelector)) return;
  const value = input.value;
  const upper = value.toUpperCase();
  if (value === upper) return;
  const start = input.selectionStart;
  const end = input.selectionEnd;
  const direction = input.selectionDirection;
  input.value = upper;
  if (start !== null && end !== null) {
    input.setSelectionRange(value.slice(0, start).toUpperCase().length, value.slice(0, end).toUpperCase().length, direction);
  }
}

function uppercaseFormText(form) {
  form.querySelectorAll(uppercaseTextSelector).forEach(uppercaseTextInput);
}

function enableUppercaseText(form) {
  form.addEventListener("input", (event) => {
    if (!event.isComposing) uppercaseTextInput(event.target);
  });
  form.addEventListener("compositionend", (event) => uppercaseTextInput(event.target));
  form.addEventListener("change", (event) => uppercaseTextInput(event.target));
}
