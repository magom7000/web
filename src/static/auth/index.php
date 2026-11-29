<?php
// Minimal GitHub OAuth helper for Decap CMS. Config comes from config.php (written during deployment).
$cfg = require __DIR__ . '/config.php';
$origins = $cfg['origins'];

function bail($msg) { http_response_code(400); header('Content-Type: text/plain; charset=utf-8'); echo $msg; exit; }
$secure = !empty($_SERVER['HTTPS']);

if (isset($_GET['code'])) {
    // --- step 2: GitHub sent us back ---
    $state = $_GET['state'] ?? '';
    $saved = $_COOKIE['oauth_state'] ?? '';
    if ($saved === '' || !hash_equals($saved, $state)) bail('Ungültiger Status (state). Bitte Fenster schließen und erneut anmelden.');
    setcookie('oauth_state', '', ['expires' => time() - 3600, 'path' => '/auth/']);

    $ch = curl_init('https://github.com/login/oauth/access_token');
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => ['Accept: application/json', 'User-Agent: decap-oauth'],
        CURLOPT_POSTFIELDS => http_build_query(['client_id' => $cfg['client_id'], 'client_secret' => $cfg['client_secret'], 'code' => $_GET['code']]),
    ]);
    $res = curl_exec($ch);
    curl_close($ch);
    $data = json_decode((string)$res, true);
    if (empty($data['access_token'])) bail('GitHub hat keinen Zugangsschlüssel geliefert.');
    $msg = 'authorization:github:success:' . json_encode(['token' => $data['access_token'], 'provider' => 'github']);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    ?><!doctype html><meta charset="utf-8"><title>Anmeldung</title>
<p>Anmeldung erfolgreich – dieses Fenster schließt sich gleich.</p>
<script>
(function () {
  var allowed = <?= json_encode($origins, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES) ?>;
  var msg = <?= json_encode($msg, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES) ?>;
  function receive(e) {
    if (allowed.indexOf(e.origin) === -1) return;
    window.opener.postMessage(msg, e.origin);
    window.removeEventListener('message', receive, false);
    setTimeout(function () { window.close(); }, 300);
  }
  window.addEventListener('message', receive, false);
  window.opener.postMessage('authorizing:github', '*');
})();
</script><?php
    exit;
}

// --- step 1: send the editor to GitHub ---
$state = bin2hex(random_bytes(16));
setcookie('oauth_state', $state, ['expires' => time() + 600, 'path' => '/auth/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
$scope = 'repo,user';
header('Location: https://github.com/login/oauth/authorize?' . http_build_query(['client_id' => $cfg['client_id'], 'scope' => $scope, 'state' => $state]));
