const choice = document.getElementById('analytics-choice')
function renderChoice() {
  choice.textContent = localStorage.getItem('fc.optout') ? 'Allow site analytics' : 'Opt out of site analytics'
}
try {
  renderChoice()
  choice.hidden = false
  choice.addEventListener('click', () => {
    if (localStorage.getItem('fc.optout')) localStorage.removeItem('fc.optout')
    else {
      localStorage.setItem('fc.optout', '1')
      localStorage.removeItem('fc.visitor')
      sessionStorage.removeItem('fc.session')
    }
    renderChoice()
  })
} catch {
  choice.hidden = true
}
