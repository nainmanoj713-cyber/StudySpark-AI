# Windows PowerShell 5.1. No network requests. Outputs text to the console only.
param([Parameter(Mandatory=$true)][string]$Pdf, [string]$Language="en-GB")
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime] | Out-Null
[Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
[Windows.Globalization.Language, Windows.Globalization, ContentType=WindowsRuntime] | Out-Null
$asTasks = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1
}
$opMethod = $asTasks | Where-Object { $_.IsGenericMethod -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation*' } | Select-Object -First 1
function Wait-LocalOperation($Operation, [Type]$ResultType) {
    $task = $opMethod.MakeGenericMethod($ResultType).Invoke($null,@($Operation))
    return $task.GetAwaiter().GetResult()
}
$item = Get-Item -LiteralPath $Pdf
if ($item.Extension -ne '.pdf' -or $item.Length -gt 5MB) { throw 'Choose a local PDF up to 5 MB.' }
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new($Language))
if ($null -eq $engine) { throw "No installed OCR engine for $Language." }
$file = Wait-LocalOperation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($item.FullName)) ([Windows.Storage.StorageFile])
$doc = Wait-LocalOperation ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
if ($doc.PageCount -gt 40) { throw 'Choose up to 40 pages.' }
for ($i = 0; $i -lt $doc.PageCount; $i++) {
    $page = $doc.GetPage($i)
    $stream = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
    $bitmap = $null
    try {
        $options = [Windows.Data.Pdf.PdfPageRenderOptions]::new()
        $scale = [Math]::Min(2.0, 2400.0 / [Math]::Max($page.Size.Width, $page.Size.Height))
        $options.DestinationWidth = [Math]::Max(1,[int]($page.Size.Width * $scale))
        $options.DestinationHeight = [Math]::Max(1,[int]($page.Size.Height * $scale))
        $action = $page.RenderToStreamAsync($stream,$options)
        $actionMethod = $asTasks | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' }
        $actionMethod.Invoke($null,@($action)).GetAwaiter().GetResult() | Out-Null
        $stream.Seek(0)
        $decoder = Wait-LocalOperation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bitmap = Wait-LocalOperation ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $result = Wait-LocalOperation ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
        Write-Host ("Page {0} - review before pasting" -f ($i+1))
        if ($result.Lines.Count -eq 0) { Write-Warning 'No readable text detected.' }
        foreach ($line in $result.Lines) { Write-Output $line.Text }
        Write-Output ""
    } finally {
        if ($bitmap) { $bitmap.Dispose() }
        $stream.Dispose()
        $page.Dispose()
    }
}