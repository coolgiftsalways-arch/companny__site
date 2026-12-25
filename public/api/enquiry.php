<?php
/* Receives the enquiry form. Every enquiry is saved to nexit-enquiries/enquiries.csv, one folder
   above the public website, and emailed to the company address. */
declare(strict_types=1);
const TO = 'info@mynexit.in';
date_default_timezone_set('Asia/Kolkata');

$json = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
function answer(int $code, array $data): never {
    global $json;
    http_response_code($code);
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    if ($json) { header('Content-Type: application/json; charset=utf-8'); echo json_encode($data); exit; }
    header('Content-Type: text/html; charset=utf-8');
    $text = htmlspecialchars($data['message'] ?? 'Thank you. We have your enquiry. Your reference is ' . ($data['reference'] ?? '') . '.');
    echo "<!doctype html><meta name=viewport content='width=device-width'><title>Nex IT</title><body style='background:#07111f;color:#f5f5f5;font:18px system-ui;padding:3rem'><p>$text</p><p><a style='color:#ff6a00' href='/free-consultation/'>Back</a></p>";
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); answer(405, ['ok' => false, 'message' => 'Please use the enquiry form.']); }
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== strtok($_SERVER['HTTP_HOST'] ?? '', ':')) answer(403, ['ok' => false, 'message' => 'Please use the form on our website.']);

/* One line, no control characters: also stops extra email headers being slipped in. */
function field(string $name, int $max): string {
    $v = is_string($_POST[$name] ?? null) ? $_POST[$name] : '';
    $v = preg_replace('/[\x00-\x1F\x7F]+/', ' ', $v) ?? '';
    return trim(preg_match('/^.{0,' . $max . '}/us', $v, $m) ? $m[0] : '');
}
$reference = 'NX-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
if (($_POST['website'] ?? '') !== '') answer(200, ['ok' => true, 'reference' => $reference]);   // hidden field: only robots fill it in

$type = field('type', 20) === 'Project enquiry' ? 'Project enquiry' : 'Free consultation';
$name = field('name', 80); $phone = field('phone', 24); $email = field('email', 120); $service = field('service', 80);
$details = is_string($_POST['details'] ?? null) ? $_POST['details'] : '';
$details = trim(preg_replace('/[\x00-\x08\x0B-\x1F\x7F]+/', '', substr($details, 0, 12000)) ?? '');
if (strlen($name) < 2) answer(422, ['ok' => false, 'message' => 'Please enter your name.']);
if (strlen(preg_replace('/\D/', '', $phone)) < 7) answer(422, ['ok' => false, 'message' => 'Please enter a contact number we can call.']);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) answer(422, ['ok' => false, 'message' => 'Please check your email address.']);
if ($service === '' || strlen($details) < 10) answer(422, ['ok' => false, 'message' => 'Please choose a service and tell us a little about the project.']);

/* Outside the public folder, so nobody can open it in a browser. */
$dir = dirname(rtrim($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__), '/')) . '/nexit-enquiries';
$ready = is_dir($dir) || @mkdir($dir, 0700, true);
if ($ready) {   // at most 5 enquiries in 10 minutes from one connection
    $file = $dir . '/recent.json'; $now = time(); $who = substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $dir), 0, 16);
    if ($h = @fopen($file, 'c+')) {
        flock($h, LOCK_EX);
        $recent = array_values(array_filter(json_decode(stream_get_contents($h) ?: '[]', true) ?: [], fn($r) => $r[1] > $now - 600));
        $count = count(array_filter($recent, fn($r) => $r[0] === $who));
        if ($count < 5) $recent[] = [$who, $now];
        ftruncate($h, 0); rewind($h); fwrite($h, json_encode($recent)); fclose($h);
        if ($count >= 5) answer(429, ['ok' => false, 'message' => 'You have sent several enquiries already. Please wait a few minutes, or call us.']);
    }
}
$saved = false; $csv = $dir . '/enquiries.csv';
if ($ready && ($h = @fopen($csv, 'a'))) {
    flock($h, LOCK_EX);
    if (fstat($h)['size'] === 0) { fwrite($h, "\xEF\xBB\xBF"); fputcsv($h, ['Reference', 'Date', 'Type', 'Name', 'Contact', 'Email', 'Service', 'Details', 'Status'], ',', '"', ''); }   // the first bytes let Excel read every language
    $safe = fn($v) => preg_match('/^[=+\-@\t\r]/', $v) ? "'" . $v : $v;   // stops a spreadsheet running it as a formula
    $saved = fputcsv($h, array_map($safe, [$reference, date('Y-m-d H:i'), $type, $name, $phone, $email, $service, $details, 'New']), ',', '"', '') !== false;
    fclose($h);
}
$body = "$type\nReference: $reference\n\nName: $name\nContact: $phone\nEmail: $email\nService: $service\n\n$details\n";
$sent = @mail(TO, '=?UTF-8?B?' . base64_encode("$type: $service ($reference)") . '?=', $body, "From: Nex IT website <" . TO . ">\r\nReply-To: $email\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8", '-f' . TO);
if (!$saved && !$sent) answer(503, ['ok' => false, 'message' => 'The form could not be sent just now. Please call us or message us on WhatsApp.']);
answer(200, ['ok' => true, 'reference' => $reference]);
