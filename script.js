// Simple calculator logic with basic input sanitization and keyboard support

const display = document.getElementById('display');
const keys = document.querySelector('.keys');

let current = ''; // expression shown in display

function updateDisplay(value){
  display.textContent = value === '' ? '0' : value;
}

function appendValue(val){
  // prevent multiple leading zeros
  if (current === '0' && val === '0') return;
  // prevent two decimals in the same number segment
  if (val === '.') {
    // split on operators to check last segment
    const parts = current.split(/[\+\-\*\/]/);
    const last = parts[parts.length - 1];
    if (last.includes('.')) return;
    if (last === '') { // e.g., user presses '.' after an operator
      current += '0';
    }
  }
  current += val;
  updateDisplay(current);
}

function clearAll(){
  current = '';
  updateDisplay(current);
}

function deleteLast(){
  current = current.slice(0, -1);
  updateDisplay(current);
}

function safeEvaluate(expr){
  // Only allow digits, parentheses, operators, decimal points and spaces
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
    throw new Error('Invalid characters');
  }
  // Prevent expressions that start or end with invalid operators (except minus for negative numbers)
  if (/^[+*/]/.test(expr) || /[+\-*/.]$/.test(expr)) {
    throw new Error('Malformed expression');
  }
  // Evaluate using Function for local sandbox
  // Note: This is for a simple local calculator UI. For critical apps, use a real parser.
  // Replace Unicode multiplication/divide if present
  expr = expr.replace(/×/g, '*').replace(/÷/g, '/').trim();
  return Function('"use strict";return (' + expr + ')')();
}

function calculate(){
  if (current.trim() === '') return;
  try {
    const result = safeEvaluate(current);
    current = String(result);
    updateDisplay(current);
  } catch (e) {
    updateDisplay('Error');
    current = '';
    console.error('Calc error:', e);
  }
}

// Button clicks
keys.addEventListener('click', (e) => {
  const target = e.target;
  if (!target.matches('button')) return;

  const value = target.getAttribute('data-value');
  const action = target.getAttribute('data-action');

  if (action === 'clear') {
    clearAll();
    return;
  }
  if (action === 'delete') {
    deleteLast();
    return;
  }
  if (action === 'calculate') {
    calculate();
    return;
  }
  if (value) {
    appendValue(value);
  }
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '(', ')', '.'].includes(e.key)) {
    appendValue(e.key);
    e.preventDefault();
    return;
  }
  if (e.key === 'Enter' || e.key === '=') {
    calculate();
    e.preventDefault();
    return;
  }
  if (e.key === 'Backspace') {
    deleteLast();
    e.preventDefault();
    return;
  }
  if (e.key === 'Escape') {
    clearAll();
    e.preventDefault();
    return;
  }
});

// Initialize
updateDisplay(current);