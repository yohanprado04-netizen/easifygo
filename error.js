(function () {
  'use strict';
  var r = document.getElementById('rl');
  if (r) r.addEventListener('click', function () { location.reload(); });
  var b = document.getElementById('bk');
  if (b && history.length > 1 && document.referrer && document.referrer.indexOf(location.origin) === 0) {
    b.hidden = false;
    b.addEventListener('click', function () { history.back(); });
  }
})();
