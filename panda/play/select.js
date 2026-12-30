// Existing station challenges keep their original course, score and URL.
function selectCourse() {
  if (!location.hash) location.replace(new URL('bamboo/', location.href))
}
window.addEventListener('hashchange', selectCourse)
selectCourse()
