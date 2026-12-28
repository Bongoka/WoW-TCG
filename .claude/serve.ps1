# Minimaler statischer Webserver für die Vorschau (kein Node/Python nötig)
param([int]$Port = 8765)
$root = Split-Path -Parent $PSScriptRoot
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
            '.png'='image/png'; '.jpg'='image/jpeg'; '.pdf'='application/pdf'; '.json'='application/json'; '.svg'='image/svg+xml'; '.webp'='image/webp'; '.mp3'='audio/mpeg'; '.ogg'='audio/ogg'; '.wasm'='application/wasm'; '.swf'='application/x-shockwave-flash' }
$l = [System.Net.HttpListener]::new(); $l.Prefixes.Add("http://localhost:$Port/"); $l.Start()
Write-Host "Serving $root on http://localhost:$Port/"
while ($l.IsListening) {
    $ctx = $l.GetContext()
    try {
        $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/')); if (-not $rel) { $rel = 'index.html' }
        # Simulations-Auswertungen speichern (nur reports/sim/<name>.json, sonst nichts schreibbar)
        if ($ctx.Request.HttpMethod -eq 'POST') {
            if ($rel -match '^__save/([A-Za-z0-9_.-]+\.json)$') {
                $dir = Join-Path $root 'reports\sim'; [void][IO.Directory]::CreateDirectory($dir)
                $sr = [IO.StreamReader]::new($ctx.Request.InputStream, [Text.Encoding]::UTF8); $body = $sr.ReadToEnd(); $sr.Close()
                [IO.File]::WriteAllText((Join-Path $dir $Matches[1]), $body, [Text.UTF8Encoding]::new($false))
                $ctx.Response.StatusCode = 204
            } elseif ($rel -match '^__log/([A-Za-z0-9_.-]+\.txt)$') {
                # Detail-Logs der Partien (js/gamelog.js) nach reports/logs/
                $dir = Join-Path $root 'reports\logs'; [void][IO.Directory]::CreateDirectory($dir)
                $sr = [IO.StreamReader]::new($ctx.Request.InputStream, [Text.Encoding]::UTF8); $body = $sr.ReadToEnd(); $sr.Close()
                [IO.File]::WriteAllText((Join-Path $dir $Matches[1]), $body, [Text.UTF8Encoding]::new($false))
                $ctx.Response.StatusCode = 204
            } elseif ($rel -eq '__rldecks') {
                # Roguelike-Gegnerdecks aus der Debug-Galerie (Nutzer 15.12.2026): JSON → js/rl_enemy_decks.js, dazu neue
                # Versionsnummer dieser Datei in index.html (Browser-Cache online)
                $sr = [IO.StreamReader]::new($ctx.Request.InputStream, [Text.Encoding]::UTF8); $body = $sr.ReadToEnd(); $sr.Close()
                $null = $body | ConvertFrom-Json                                                    # nur gültiges JSON (sonst Fehler → 500)
                $js = Join-Path $root 'js\rl_enemy_decks.js'
                $head = ([IO.File]::ReadAllLines($js) | Where-Object { $_ -like '//*' }) -join "`n"
                [IO.File]::WriteAllText($js, $head + "`nvar RL_ENEMY_DECKS = " + $body + ";`n", [Text.UTF8Encoding]::new($false))
                $ix = Join-Path $root 'index.html'; $v = Get-Date -Format 'yyyyMMddHHmmss'
                $html = [IO.File]::ReadAllText($ix) -replace 'src="js/rl_enemy_decks\.js(\?v=[0-9]*)?"', "src=`"js/rl_enemy_decks.js?v=$v`""
                [IO.File]::WriteAllText($ix, $html, [Text.UTF8Encoding]::new($false))
                $ctx.Response.StatusCode = 204
            } else { $ctx.Response.StatusCode = 403 }
            continue
        }
        $path = [IO.Path]::GetFullPath((Join-Path $root $rel))
        if ($path.StartsWith($root) -and (Test-Path $path -PathType Leaf)) {
            $bytes = [IO.File]::ReadAllBytes($path)
            $ct = $types[[IO.Path]::GetExtension($path).ToLower()]; if ($ct) { $ctx.Response.ContentType = $ct }
            $ctx.Response.Headers.Add('Cache-Control', 'no-store'); $ctx.Response.Headers.Add('Document-Policy', 'js-profiling')
            $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else { $ctx.Response.StatusCode = 404 }
    } catch { $ctx.Response.StatusCode = 500 } finally { $ctx.Response.Close() }
}
