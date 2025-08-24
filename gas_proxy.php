<?php
// gas_proxy.php — proxy ke Google Apps Script Web App, menghindari CORS

// === GANTI dengan URL Web App GAS Anda (tanpa path tambahan) ===
$GAS_BASE = 'https://script.google.com/macros/s/AKfycbydOzjvx7dzZjrT0nWqAxnLPWy6CWS0qUQxgitUCCUt77Hf7YRIU91K9xhIEHPcZoV-6A/exec';
// =================================================================

$allowed = ['pull','full-pull','push'];
$route = isset($_GET['route']) ? $_GET['route'] : '';
if (!in_array($route, $allowed)) {
  http_response_code(400);
  header('Content-Type: application/json; charset=UTF-8');
  echo json_encode(['ok'=>false, 'error'=>'Invalid route']);
  exit;
}

$url = $GAS_BASE . '?route=' . rawurlencode($route);
$input = file_get_contents('php://input');
if ($input === false || $input === '') $input = '{}';

$ch = curl_init($url);
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST           => true,
  CURLOPT_HTTPHEADER     => ['Content-Type: text/plain; charset=UTF-8'], // cocok dengan Code.gs
  CURLOPT_POSTFIELDS     => $input,
  CURLOPT_TIMEOUT        => 30,
  CURLOPT_FOLLOWLOCATION => true,
]);

$resp = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err  = curl_error($ch);
curl_close($ch);

http_response_code($code ?: 502);
header('Content-Type: application/json; charset=UTF-8');
// (Boleh kasih ACAO juga, tapi same-origin sudah cukup)
header('Access-Control-Allow-Origin: *');

if ($resp === false) {
  echo json_encode(['ok'=>false, 'error'=>'Proxy error: '.$err]);
} else {
  echo $resp;
}
