[CmdletBinding()]
param (
    [Parameter(Mandatory=$true)]
    [ValidateSet('convert', 'analyse', 'diff', 'rewrite')]
    [string] $action,
    [ValidateScript({ [string]::IsNullOrEmpty($_) -or (Test-Path $_ -PathType Leaf) })]
    [string]$file,
    [string]$outfile
)

if ($file) {
    $path = (Resolve-Path -Path $file).Path
}
else {
    $path = $null
}

if ($outfile) {
    $outpath = $outfile
}
else {
    $outpath = $null
}

if ($action -eq 'analyse') {
    $scriptPython = "analyseLotCsv.py"
} elseif ($action -eq 'convert') {
    $scriptPython = "convertCsvToJson.py"
} elseif ($action -eq 'rewrite') {
    $scriptPython = "rewrite.py"
} elseif ($action -eq 'diff') {
    $scriptPython = "analyseDiffCsv.py"
}
$cmd ="python $scriptPython"
if ($path) {
    $cmd = "$cmd $path"
}
if ($outpath) {
    $cmd = "$cmd $outpath"
}
$expr = "Set-Location python && $cmd && Set-Location ..";
Invoke-Expression "$expr"
